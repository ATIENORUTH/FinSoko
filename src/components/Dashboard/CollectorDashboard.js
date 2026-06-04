import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  getCollectorRoutes, 
  getAllPickupRequests, 
  updatePickupStatus,
  optimizeRoutes
} from '../../services/mockApi';
import './Dashboard.css';

const CollectorDashboard = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('routes');
  const [routes, setRoutes] = useState([]);
  const [pickupRequests, setPickupRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [optimizing, setOptimizing] = useState(false);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [routeData, requestData] = await Promise.all([
        getCollectorRoutes(user.id),
        getAllPickupRequests()
      ]);
      setRoutes(routeData);
      setPickupRequests(requestData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOptimizeRoutes = async () => {
    setOptimizing(true);
    try {
      const optimized = await optimizeRoutes(user.id);
      setRoutes(optimized);
      alert('Routes optimized successfully using AI!');
    } catch (error) {
      alert('Failed to optimize routes');
    } finally {
      setOptimizing(false);
    }
  };

  const handleStatusUpdate = async (requestId, newStatus) => {
    try {
      await updatePickupStatus(requestId, newStatus);
      setPickupRequests(pickupRequests.map(req => 
        req.id === requestId ? { ...req, status: newStatus } : req
      ));
      alert(`Request marked as ${newStatus}`);
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const pendingRequests = pickupRequests.filter(r => r.status === 'pending');
  const completedToday = pickupRequests.filter(r => r.status === 'completed').length;

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Collector Dashboard</h1>
          <div className="user-info">
            <span>{user.fullName}</span>
            <span className="ward-badge">{user.ward}</span>
            <span className="stats-badge">✅ {completedToday} completed today</span>
          </div>
        </div>
        <button onClick={logout} className="logout-button">Logout</button>
      </header>

      <nav className="dashboard-nav">
        <button 
          className={activeTab === 'routes' ? 'active' : ''} 
          onClick={() => setActiveTab('routes')}
        >
          🗺️ Optimized Routes
        </button>
        <button 
          className={activeTab === 'requests' ? 'active' : ''} 
          onClick={() => setActiveTab('requests')}
        >
          📋 Pickup Requests
        </button>
        <button 
          className={activeTab === 'workload' ? 'active' : ''} 
          onClick={() => setActiveTab('workload')}
        >
          📊 Workload Map
        </button>
      </nav>

      <main className="dashboard-content">
        {activeTab === 'routes' && (
          <div className="tab-content">
            <div className="section-header">
              <h2>Optimized Collection Routes</h2>
              <button 
                onClick={handleOptimizeRoutes} 
                className="optimize-button"
                disabled={optimizing}
              >
                {optimizing ? '🔄 Optimizing...' : '🤖 AI Optimize Routes'}
              </button>
            </div>
            {routes.length === 0 ? (
              <p className="empty-state">No routes available. Click optimize to generate routes.</p>
            ) : (
              <div className="routes-list">
                {routes.map(route => (
                  <div key={route.id} className="route-card">
                    <div className="route-header">
                      <h3>Route #{route.id}</h3>
                      <div className="route-stats">
                        <span>⏱️ {route.estimatedTime}</span>
                        <span>📍 {route.distance}</span>
                      </div>
                    </div>
                    <div className="route-stops">
                      <h4>Stops:</h4>
                      <ol>
                        {route.stops.map((stop, index) => (
                          <li key={index}>{stop}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="tab-content">
            <section className="requests-section">
              <div className="section-header">
                <h2>Pickup Requests</h2>
                <span className="badge-count">{pendingRequests.length} pending</span>
              </div>
              {pickupRequests.length === 0 ? (
                <p className="empty-state">No pickup requests</p>
              ) : (
                <div className="request-list">
                  {pickupRequests.map(request => (
                    <div key={request.id} className="request-card">
                      <div className="request-info">
                        <h3>{request.location}</h3>
                        <p>Ward: {request.ward}</p>
                        <p>Type: {request.wasteType}</p>
                        <p>Date: {request.date}</p>
                      </div>
                      <div className="request-actions">
                        <span className={`status-badge ${request.status}`}>
                          {request.status}
                        </span>
                        {request.status === 'pending' && (
                          <div className="action-buttons">
                            <button 
                              onClick={() => handleStatusUpdate(request.id, 'in_progress')}
                              className="action-button progress"
                            >
                              Start
                            </button>
                            <button 
                              onClick={() => handleStatusUpdate(request.id, 'completed')}
                              className="action-button complete"
                            >
                              Complete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'workload' && (
          <div className="tab-content">
            <section className="workload-section">
              <h2>Daily Workload Map</h2>
              <div className="workload-summary">
                <div className="workload-card">
                  <h3>Total Requests</h3>
                  <p className="stat-number">{pickupRequests.length}</p>
                </div>
                <div className="workload-card">
                  <h3>Pending</h3>
                  <p className="stat-number pending">{pendingRequests.length}</p>
                </div>
                <div className="workload-card">
                  <h3>Completed Today</h3>
                  <p className="stat-number completed">{completedToday}</p>
                </div>
                <div className="workload-card">
                  <h3>Efficiency Rate</h3>
                  <p className="stat-number">{pickupRequests.length > 0 ? Math.round((completedToday / pickupRequests.length) * 100) : 0}%</p>
                </div>
              </div>

              <div className="workload-visualization">
                <h3>Request Distribution by Ward</h3>
                <div className="ward-distribution">
                  {['Ward 1', 'Ward 2', 'Ward 3'].map(ward => {
                    const wardRequests = pickupRequests.filter(r => r.ward === ward).length;
                    const percentage = pickupRequests.length > 0 ? (wardRequests / pickupRequests.length) * 100 : 0;
                    return (
                      <div key={ward} className="ward-bar">
                        <div className="ward-label">{ward}</div>
                        <div className="bar-container">
                          <div 
                            className="bar-fill" 
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <div className="ward-count">{wardRequests}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default CollectorDashboard;
