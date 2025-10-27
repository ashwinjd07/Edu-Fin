import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Components
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Portfolio from './pages/Portfolio';
import Analysis from './pages/Analysis';
import Learning from './pages/Learning';
import Simulator from './pages/Simulator';
import Profile from './pages/Profile';

// Services
import { authService, testConnection, setupSocketListeners, disconnectSocket } from './services/authService';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendStatus, setBackendStatus] = useState('checking');
  const [realTimeData, setRealTimeData] = useState({});

  useEffect(() => {
    // Test backend connection first
    const checkBackend = async () => {
      try {
        console.log('🔍 Checking backend connection...');
        const result = await testConnection();
        console.log('✅ Backend response:', result);
        setBackendStatus('connected');
        
        // Setup real-time socket connection
        const socket = setupSocketListeners(
          // Stock update handler
          (stockData) => {
            console.log('📈 Real-time stock update:', stockData);
            setRealTimeData(prev => ({ ...prev, stocks: stockData }));
          },
          // Transaction update handler
          (transactionData) => {
            console.log('💳 Real-time transaction update:', transactionData);
            setRealTimeData(prev => ({ ...prev, transactions: transactionData }));
          }
        );
        
      } catch (error) {
        console.error('❌ Backend connection failed:', error.message);
        setBackendStatus('mock');
      }
    };

    checkBackend();

    // Then check if user is logged in
    const checkAuth = async () => {
      try {
        const userData = await authService.getCurrentUser();
        setUser(userData);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Cleanup socket connection on unmount
    return () => {
      disconnectSocket();
    };
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3"></div>
          <div>Loading EduFin...</div>
          {backendStatus === 'checking' && <small className="text-muted">Checking backend connection...</small>}
          {backendStatus === 'mock' && (
            <div className="alert alert-warning mt-3">
              <strong>⚠️ Running in Demo Mode</strong><br />
              Backend not connected, using demo data
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        <Navbar user={user} onLogout={handleLogout} />
        
        {backendStatus === 'mock' && (
          <div className="alert alert-info text-center m-2">
            <strong>🔧 Demo Mode Active</strong> - Using simulated data. Backend features will work with demo data.
          </div>
        )}
        
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route 
            path="/login" 
            element={user ? <Navigate to="/dashboard" /> : <Login onLogin={handleLogin} />} 
          />
          <Route 
            path="/register" 
            element={user ? <Navigate to="/dashboard" /> : <Register onLogin={handleLogin} />} 
          />
          <Route 
            path="/dashboard" 
            element={<Dashboard user={user} realTimeData={realTimeData} />} 
          />
          <Route 
            path="/portfolio" 
            element={<Portfolio user={user} realTimeData={realTimeData} />} 
          />
          <Route 
            path="/analysis" 
            element={<Analysis user={user} realTimeData={realTimeData} />} 
          />
          <Route 
            path="/learning" 
            element={<Learning user={user} />} 
          />
          <Route 
            path="/simulator" 
            element={<Simulator user={user} realTimeData={realTimeData} />} 
          />
          <Route 
            path="/profile" 
            element={<Profile user={user} onLogout={handleLogout} />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;