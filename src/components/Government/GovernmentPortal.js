import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getAnalytics } from '../../services/mockApi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import './Government.css';

const GovernmentPortal = () => {
  const { user, logout } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const data = await getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!analytics) {
    return <div className="loading">No data available</div>;
  }

  const totalHotspots = analytics.wasteHotspots.reduce((sum, h) => sum + h.count, 0);
  const highRiskZones = analytics.floodRiskZones.filter(z => z.risk === 'high').length;
  const avgRecyclingRate = Math.round(analytics.recyclingRate.reduce((sum, r) => sum + r.rate, 0) / analytics.recyclingRate.length);

  return (
    <div className="government-portal">
      <header className="portal-header">
        <div className="header-content">
          <h1>🏛️ Government Analytics Portal</h1>
          <p className="subtitle">SDG 11 - Sustainable Cities & Communities</p>
        </div>
        <button onClick={logout} className="logout-button">Logout</button>
      </header>

      <nav className="portal-nav">
        <button 
          className={activeTab === 'overview' ? 'active' : ''} 
          onClick={() => setActiveTab('overview')}
        >
          📊 Overview
        </button>
        <button 
          className={activeTab === 'waste' ? 'active' : ''} 
          onClick={() => setActiveTab('waste')}
        >
          🗑️ Waste Hotspots
        </button>
        <button 
          className={activeTab === 'collection' ? 'active' : ''} 
          onClick={() => setActiveTab('collection')}
        >
          🚛 Collection Performance
        </button>
        <button 
          className={activeTab === 'recycling' ? 'active' : ''} 
          onClick={() => setActiveTab('recycling')}
        >
          ♻️ Recycling Rate
        </button>
        <button 
          className={activeTab === 'flood' ? 'active' : ''} 
          onClick={() => setActiveTab('flood')}
        >
          🌊 Flood Risk Zones
        </button>
      </nav>

      <main className="portal-content">
        {activeTab === 'overview' && (
          <div className="tab-content">
            <section className="kpi-section">
              <h2>Key Performance Indicators</h2>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-icon">🗑️</div>
                  <div className="kpi-content">
                    <h3>Waste Hotspots</h3>
                    <p className="kpi-value">{totalHotspots}</p>
                    <p className="kpi-label">Reported locations</p>
                  </div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-icon">🌊</div>
                  <div className="kpi-content">
                    <h3>High Risk Zones</h3>
                    <p className="kpi-value">{highRiskZones}</p>
                    <p className="kpi-label">Flood risk areas</p>
                  </div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-icon">♻️</div>
                  <div className="kpi-content">
                    <h3>Avg Recycling Rate</h3>
                    <p className="kpi-value">{avgRecyclingRate}%</p>
                    <p className="kpi-label">Monthly average</p>
                  </div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-icon">📈</div>
                  <div className="kpi-content">
                    <h3>Collection Efficiency</h3>
                    <p className="kpi-value">98%</p>
                    <p className="kpi-label">Target achievement</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="charts-section">
              <div className="chart-container">
                <h3>Collection Performance vs Target</h3>
                <BarChart width={600} height={300} data={analytics.collectionPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="collected" fill="#8884d8" name="Collected (tons)" />
                  <Bar dataKey="target" fill="#82ca9d" name="Target (tons)" />
                </BarChart>
              </div>
              <div className="chart-container">
                <h3>Recycling Rate Trend</h3>
                <LineChart width={600} height={300} data={analytics.recyclingRate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="rate" stroke="#8884d8" name="Rate (%)" />
                </LineChart>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'waste' && (
          <div className="tab-content">
            <section className="waste-section">
              <h2>Waste Hotspots Analysis</h2>
              <div className="hotspots-grid">
                {analytics.wasteHotspots.map((hotspot, index) => (
                  <div key={index} className="hotspot-card">
                    <div className={`hotspot-severity ${hotspot.severity}`}>
                      {hotspot.severity.toUpperCase()}
                    </div>
                    <h3>{hotspot.location}</h3>
                    <p className="hotspot-count">{hotspot.count} reports</p>
                    <div className="hotspot-bar">
                      <div 
                        className="hotspot-fill" 
                        style={{ width: `${(hotspot.count / totalHotspots) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="chart-container full-width">
                <h3>Hotspots Distribution</h3>
                <BarChart width={800} height={400} data={analytics.wasteHotspots}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="location" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="count" fill="#ff6b6b" name="Report Count" />
                </BarChart>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'collection' && (
          <div className="tab-content">
            <section className="collection-section">
              <h2>Collection Performance Analytics</h2>
              <div className="chart-container full-width">
                <BarChart width={800} height={400} data={analytics.collectionPerformance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="collected" fill="#8884d8" name="Collected (tons)" />
                  <Bar dataKey="target" fill="#82ca9d" name="Target (tons)" />
                </BarChart>
              </div>
              <div className="performance-summary">
                <h3>Performance Summary</h3>
                <div className="summary-cards">
                  {analytics.collectionPerformance.map((month, index) => {
                    const efficiency = Math.round((month.collected / month.target) * 100);
                    return (
                      <div key={index} className="summary-card">
                        <h4>{month.month}</h4>
                        <p>Collected: {month.collected} tons</p>
                        <p>Target: {month.target} tons</p>
                        <p className={`efficiency ${efficiency >= 100 ? 'good' : 'fair'}`}>
                          Efficiency: {efficiency}%
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'recycling' && (
          <div className="tab-content">
            <section className="recycling-section">
              <h2>Recycling Rate Analytics</h2>
              <div className="chart-container full-width">
                <LineChart width={800} height={400} data={analytics.recyclingRate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="rate" stroke="#00C49F" strokeWidth={3} name="Recycling Rate (%)" />
                </LineChart>
              </div>
              <div className="recycling-insights">
                <h3>Key Insights</h3>
                <div className="insight-cards">
                  <div className="insight-card positive">
                    <h4>📈 Trend Analysis</h4>
                    <p>Recycling rate has increased by {analytics.recyclingRate[analytics.recyclingRate.length - 1].rate - analytics.recyclingRate[0].rate}% over the period</p>
                  </div>
                  <div className="insight-card">
                    <h4>🎯 Target Achievement</h4>
                    <p>Current rate of {avgRecyclingRate}% is {avgRecyclingRate >= 40 ? 'above' : 'below'} the 40% target</p>
                  </div>
                  <div className="insight-card">
                    <h4>💡 Recommendation</h4>
                    <p>Focus on community education and incentive programs to improve recycling participation</p>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'flood' && (
          <div className="tab-content">
            <section className="flood-section">
              <h2>Flood Risk Zones Analysis</h2>
              <div className="flood-zones-grid">
                {analytics.floodRiskZones.map((zone, index) => (
                  <div key={index} className={`flood-zone-card ${zone.risk}`}>
                    <div className="zone-header">
                      <h3>{zone.zone}</h3>
                      <span className={`risk-badge ${zone.risk}`}>
                        {zone.risk.toUpperCase()} RISK
                      </span>
                    </div>
                    <div className="zone-metrics">
                      <div className="metric">
                        <span className="metric-label">Waste Level:</span>
                        <span className="metric-value">{zone.wasteLevel}%</span>
                      </div>
                      <div className="waste-level-bar">
                        <div 
                          className="waste-level-fill" 
                          style={{ width: `${zone.wasteLevel}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="chart-container full-width">
                <h3>Flood Risk vs Waste Level</h3>
                <BarChart width={800} height={400} data={analytics.floodRiskZones}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="zone" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="wasteLevel" fill="#FF8042" name="Waste Level (%)" />
                </BarChart>
              </div>
              <div className="flood-recommendations">
                <h3>Recommendations</h3>
                <ul>
                  <li>Prioritize waste collection in high-risk zones (Zone A, Zone D)</li>
                  <li>Implement early warning systems for flood-prone areas</li>
                  <li>Increase monitoring frequency during rainy season</li>
                  <li>Deploy additional resources to zones with waste level &gt; 70%</li>
                </ul>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default GovernmentPortal;
