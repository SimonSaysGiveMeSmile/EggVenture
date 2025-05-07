import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import API from './services/api';

const App = () => {
  const [healthStatus, setHealthStatus] = useState('Checking...');
  const [isBackendConnected, setIsBackendConnected] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check backend health on application start
  useEffect(() => {
    const checkBackendHealth = async () => {
      try {
        const health = await API.checkHealth();
        setHealthStatus(health.message || 'Backend is running');
        setIsBackendConnected(true);
      } catch (error) {
        console.error('Backend health check failed:', error);
        setHealthStatus('Backend connection failed. Please check if backend server is running on port 8000.');
        setIsBackendConnected(false);
      }
    };

    checkBackendHealth();
  }, []);

  // Function to load an HTML file in an iframe
  const LegacyPage = ({ htmlFile }) => (
    <iframe 
      src={`/${htmlFile}`} 
      style={{ width: '100%', height: '100vh', border: 'none' }}
      title={htmlFile}
    />
  );

  return (
    <div className="react-app-container" style={{ position: 'fixed', top: 0, right: 0, zIndex: 1000, maxWidth: '300px', background: 'rgba(255,255,255,0.9)', padding: '10px', borderRadius: '0 0 0 10px' }}>
      {!isBackendConnected && (
        <div className="backend-warning" style={{ color: 'red', fontWeight: 'bold' }}>
          <strong>Warning:</strong> {healthStatus}
        </div>
      )}
      {isBackendConnected && (
        <div className="backend-status" style={{ color: 'green' }}>
          {healthStatus}
        </div>
      )}
      
      {/* Let the static HTML handle the main content */}
      <Routes>
        <Route path="/" element={null} />
        <Route path="/app" element={null} />
        <Route path="/profile" element={null} />
        {/* Add more routes for React components as you migrate from HTML */}
      </Routes>
    </div>
  );
};

export default App; 