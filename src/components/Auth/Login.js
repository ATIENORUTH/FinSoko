import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { login as loginApi } from '../../services/mockApi';
import './Auth.css';

const Login = ({ onToggleAuth }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await loginApi(email, password);
      login(user);
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Waste Management System</h2>
          <p className="sdg-badge">SDG 11 - Sustainable Cities & Communities</p>
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div className="auth-footer">
          <p>Don't have an account? <button onClick={onToggleAuth} className="link-button">Sign Up</button></p>
          <div className="demo-credentials">
            <p><strong>Demo Accounts:</strong></p>
            <p>Citizen: citizen@example.com / password123</p>
            <p>Collector: collector@example.com / password123</p>
            <p>Government: gov@example.com / password123</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
