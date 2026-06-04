import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import CitizenDashboard from './components/Dashboard/CitizenDashboard';
import CollectorDashboard from './components/Dashboard/CollectorDashboard';
import GovernmentPortal from './components/Government/GovernmentPortal';
import RecyclingMarketplace from './components/Marketplace/RecyclingMarketplace';
import './App.css';

function AppContent() {
  const { user, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [view, setView] = useState('dashboard'); // 'dashboard' or 'marketplace'

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!user) {
    return isLogin ? (
      <Login onToggleAuth={() => setIsLogin(false)} />
    ) : (
      <Signup onToggleAuth={() => setIsLogin(true)} />
    );
  }

  // Route based on user role
  const renderDashboard = () => {
    switch (user.role) {
      case 'citizen':
        return <CitizenDashboard />;
      case 'collector':
        return <CollectorDashboard />;
      case 'government':
        return <GovernmentPortal />;
      default:
        return <CitizenDashboard />;
    }
  };

  return (
    <div className="app">
      {view === 'dashboard' ? renderDashboard() : <RecyclingMarketplace />}
      
      {/* Floating navigation for marketplace access */}
      {user.role === 'citizen' && (
        <button 
          className="marketplace-toggle"
          onClick={() => setView(view === 'dashboard' ? 'marketplace' : 'dashboard')}
        >
          {view === 'dashboard' ? '♻️ Go to Marketplace' : '🏠 Back to Dashboard'}
        </button>
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
