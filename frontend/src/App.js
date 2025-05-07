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
    <div className="app-container">
      {!isBackendConnected && (
        <div className="backend-warning">
          <strong>Warning:</strong> {healthStatus}
        </div>
      )}
      
      <Routes>
        <Route path="/" element={<LegacyPage htmlFile="index.html" />} />
        <Route path="/app" element={<LegacyPage htmlFile="app.html" />} />
        <Route path="/profile" element={<LegacyPage htmlFile="profile.html" />} />
        {/* Add more routes for React components as you migrate from HTML */}
      </Routes>
    </div>
  );
};

export default App; 