import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  getPickupRequests, 
  createPickupRequest, 
  getDumpingReports, 
  createDumpingReport,
  getCollectionSchedules,
  getRewards,
  classifyWaste
} from '../../services/mockApi';
import './Dashboard.css';

const CitizenDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('pickup');
  const [pickupRequests, setPickupRequests] = useState([]);
  const [dumpingReports, setDumpingReports] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pickup request form
  const [pickupForm, setPickupForm] = useState({ location: '', wasteType: 'general' });

  // Dumping report form
  const [dumpingForm, setDumpingForm] = useState({ location: '', severity: 'medium', photo: null });
  const [classificationResult, setClassificationResult] = useState(null);
  const [classifying, setClassifying] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [requests, reports, scheds, rewardData] = await Promise.all([
        getPickupRequests(user.id),
        getDumpingReports(user.id),
        getCollectionSchedules(user.ward),
        getRewards(user.id)
      ]);
      setPickupRequests(requests);
      setDumpingReports(reports);
      setSchedules(scheds);
      setRewards(rewardData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickupSubmit = async (e) => {
    e.preventDefault();
    try {
      const newRequest = await createPickupRequest({
        userId: user.id,
        location: pickupForm.location,
        ward: user.ward,
        wasteType: pickupForm.wasteType,
        date: new Date().toISOString().split('T')[0]
      });
      setPickupRequests([...pickupRequests, newRequest]);
      setPickupForm({ location: '', wasteType: 'general' });
      alert('Pickup request submitted successfully!');
    } catch (error) {
      alert('Failed to submit pickup request');
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setDumpingForm({ ...dumpingForm, photo: file });
      setClassifying(true);
      try {
        const result = await classifyWaste(file);
        setClassificationResult(result);
      } catch (error) {
        console.error('Classification error:', error);
      } finally {
        setClassifying(false);
      }
    }
  };

  const handleDumpingSubmit = async (e) => {
    e.preventDefault();
    try {
      const newReport = await createDumpingReport({
        userId: user.id,
        location: dumpingForm.location,
        severity: dumpingForm.severity,
        date: new Date().toISOString().split('T')[0]
      });
      setDumpingReports([...dumpingReports, newReport]);
      setDumpingForm({ location: '', severity: 'medium', photo: null });
      setClassificationResult(null);
      alert('Dumping report submitted successfully! +50 points');
    } catch (error) {
      alert('Failed to submit dumping report');
    }
  };

  const totalPoints = rewards.reduce((sum, r) => sum + r.points, 0);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Citizen Dashboard</h1>
          <div className="user-info">
            <span>{user.fullName}</span>
            <span className="ward-badge">{user.ward}</span>
            <span className="points-badge">🏆 {totalPoints} pts</span>
          </div>
        </div>
        <button onClick={logout} className="logout-button">Logout</button>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'pickup' ? 'active' : ''} 
          onClick={() => setActiveTab('pickup')}
        >
          🚛 Request Pickup
        </button>
        <button 
          className={activeTab === 'dumping' ? 'active' : ''} 
          onClick={() => setActiveTab('dumping')}
        >
          📸 Report Dumping
        </button>
        <button 
          className={activeTab === 'schedule' ? 'active' : ''} 
          onClick={() => setActiveTab('schedule')}
        >
          📅 Collection Schedule
        </button>
        <button 
          className={activeTab === 'rewards' ? 'active' : ''} 
          onClick={() => setActiveTab('rewards')}
        >
          🎁 Recycling Rewards
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'pickup' && (
          <div className="tab-content">
            <section className="form-section">
              <h2>Request Waste Pickup</h2>
              <form onSubmit={handlePickupSubmit} className="pickup-form">
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={pickupForm.location}
                    onChange={(e) => setPickupForm({ ...pickupForm, location: e.target.value })}
                    placeholder="Enter pickup location"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Waste Type</label>
                  <select
                    value={pickupForm.wasteType}
                    onChange={(e) => setPickupForm({ ...pickupForm, wasteType: e.target.value })}
                  >
                    <option value="general">General Waste</option>
                    <option value="recyclable">Recyclable</option>
                    <option value="hazardous">Hazardous</option>
                    <option value="organic">Organic</option>
                  </select>
                </div>
                <button type="submit" className="submit-button">Submit Request</button>
              </form>
            </section>

            <section className="list-section">
              <h2>My Pickup Requests</h2>
              {pickupRequests.length === 0 ? (
                <p className="empty-state">No pickup requests yet</p>
              ) : (
                <div className="request-list">
                  {pickupRequests.map(request => (
                    <div key={request.id} className="request-card">
                      <div className="request-info">
                        <h3>{request.location}</h3>
                        <p>Type: {request.wasteType}</p>
                        <p>Date: {request.date}</p>
                      </div>
                      <span className={`status-badge ${request.status}`}>
                        {request.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'dumping' && (
          <div className="tab-content">
            <section className="form-section">
              <h2>Report Illegal Dumping</h2>
              <form onSubmit={handleDumpingSubmit} className="dumping-form">
                <div className="form-group">
                  <label>Location</label>
                  <input
                    type="text"
                    value={dumpingForm.location}
                    onChange={(e) => setDumpingForm({ ...dumpingForm, location: e.target.value })}
                    placeholder="Enter dumping location"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Severity</label>
                  <select
                    value={dumpingForm.severity}
                    onChange={(e) => setDumpingForm({ ...dumpingForm, severity: e.target.value })}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Upload Photo (AI Classification)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="file-input"
                  />
                  {classifying && <p className="classifying">Analyzing image...</p>}
                  {classificationResult && (
                    <div className="classification-result">
                      <p><strong>Classification:</strong> {classificationResult.classification}</p>
                      <p><strong>Confidence:</strong> {classificationResult.confidence}</p>
                      <p><strong>Recyclable:</strong> {classificationResult.recyclable ? 'Yes' : 'No'}</p>
                    </div>
                  )}
                </div>
                <button type="submit" className="submit-button">Submit Report</button>
              </form>
            </section>

            <section className="list-section">
              <h2>My Dumping Reports</h2>
              {dumpingReports.length === 0 ? (
                <p className="empty-state">No dumping reports yet</p>
              ) : (
                <div className="request-list">
                  {dumpingReports.map(report => (
                    <div key={report.id} className="request-card">
                      <div className="request-info">
                        <h3>{report.location}</h3>
                        <p>Severity: {report.severity}</p>
                        <p>Date: {report.date}</p>
                      </div>
                      <span className={`status-badge ${report.status}`}>
                        {report.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="tab-content">
            <section className="schedule-section">
              <h2>Collection Schedule - {user.ward}</h2>
              {schedules.length === 0 ? (
                <p className="empty-state">No schedules available</p>
              ) : (
                <div className="schedule-list">
                  {schedules.map(schedule => (
                    <div key={schedule.id} className="schedule-card">
                      <div className="schedule-day">
                        <h3>{schedule.day}</h3>
                        <p>{schedule.time}</p>
                      </div>
                      <span className="waste-type-badge">{schedule.wasteType}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'rewards' && (
          <div className="tab-content">
            <section className="rewards-section">
              <div className="rewards-summary">
                <h2>🏆 Total Points: {totalPoints}</h2>
                <p>Keep recycling and reporting to earn more points!</p>
              </div>
              <h3>Recent Activity</h3>
              {rewards.length === 0 ? (
                <p className="empty-state">No rewards yet</p>
              ) : (
                <div className="rewards-list">
                  {rewards.map(reward => (
                    <div key={reward.id} className="reward-card">
                      <div className="reward-info">
                        <h3>{reward.activity.replace('_', ' ').toUpperCase()}</h3>
                        <p>Date: {reward.date}</p>
                      </div>
                      <span className="points-badge">+{reward.points} pts</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default CitizenDashboard;
