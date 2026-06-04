import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getRecyclers, notifyNearestRecycler } from '../../services/mockApi';
import './Marketplace.css';

const RecyclingMarketplace = () => {
  const { user, logout } = useAuth();
  const [recyclers, setRecyclers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecycler, setSelectedRecycler] = useState(null);
  const [notificationStatus, setNotificationStatus] = useState(null);
  const [wasteForm, setWasteForm] = useState({ wasteType: '', quantity: '', location: user?.constituency || '' });

  useEffect(() => {
    loadRecyclers();
  }, []);

  const loadRecyclers = async () => {
    setLoading(true);
    try {
      const data = await getRecyclers();
      setRecyclers(data);
    } catch (error) {
      console.error('Error loading recyclers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNotify = async (recycler) => {
    try {
      const result = await notifyNearestRecycler(user.constituency, wasteForm.wasteType);
      setNotificationStatus({ success: true, message: result.message });
      setSelectedRecycler(recycler);
      setTimeout(() => setNotificationStatus(null), 3000);
    } catch (error) {
      setNotificationStatus({ success: false, message: 'Failed to send notification' });
    }
  };

  const handleConnect = (recycler) => {
    setSelectedRecycler(recycler);
    alert(`Connected with ${recycler.name}! You can now schedule pickups.`);
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="marketplace">
      <header className="marketplace-header">
        <div className="header-content">
          <h1>♻️ Recycling Marketplace</h1>
          <p className="subtitle">Connect households, collectors, and recyclers</p>
        </div>
        <button onClick={logout} className="logout-button">Logout</button>
      </header>

      <main className="marketplace-content">
        <section className="connection-form">
          <h2>Find Nearest Recycler</h2>
          <div className="form-row">
            <div className="form-group">
              <label>Your Location</label>
              <input
                type="text"
                value={wasteForm.location}
                onChange={(e) => setWasteForm({ ...wasteForm, location: e.target.value })}
                placeholder="Enter your location"
              />
            </div>
            <div className="form-group">
              <label>Waste Type</label>
              <select
                value={wasteForm.wasteType}
                onChange={(e) => setWasteForm({ ...wasteForm, wasteType: e.target.value })}
              >
                <option value="">Select waste type</option>
                <option value="plastic">Plastic</option>
                <option value="paper">Paper</option>
                <option value="glass">Glass</option>
                <option value="metal">Metal</option>
                <option value="electronics">Electronics</option>
                <option value="organic">Organic</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantity (kg)</label>
              <input
                type="number"
                value={wasteForm.quantity}
                onChange={(e) => setWasteForm({ ...wasteForm, quantity: e.target.value })}
                placeholder="Enter quantity"
              />
            </div>
          </div>
        </section>

        {notificationStatus && (
          <div className={`notification ${notificationStatus.success ? 'success' : 'error'}`}>
            {notificationStatus.message}
          </div>
        )}

        <section className="recyclers-list">
          <h2>Available Recyclers</h2>
          {recyclers.length === 0 ? (
            <p className="empty-state">No recyclers available</p>
          ) : (
            <div className="recycler-grid">
              {recyclers.map(recycler => (
                <div key={recycler.id} className="recycler-card">
                  <div className="recycler-header">
                    <h3>{recycler.name}</h3>
                    <div className="rating">
                      <span>⭐</span>
                      <span>{recycler.rating}</span>
                    </div>
                  </div>
                  <div className="recycler-info">
                    <p>📍 {recycler.location}</p>
                    <p>📦 Accepted Materials:</p>
                    <div className="materials-tags">
                      {recycler.materials.map(material => (
                        <span key={material} className="material-tag">
                          {material}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="recycler-actions">
                    <button 
                      onClick={() => handleNotify(recycler)}
                      className="notify-button"
                      disabled={!wasteForm.wasteType}
                    >
                      🔔 Notify
                    </button>
                    <button 
                      onClick={() => handleConnect(recycler)}
                      className="connect-button"
                    >
                      🔗 Connect
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="how-it-works">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Select Your Waste Type</h3>
                <p>Choose the type of recyclable materials you have</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Find Nearest Recycler</h3>
                <p>System automatically finds the closest recycler for your waste type</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Send Notification</h3>
                <p>Notify the recycler about your pickup request</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-content">
                <h3>Schedule Pickup</h3>
                <p>Connect with the recycler to schedule a convenient pickup time</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default RecyclingMarketplace;
