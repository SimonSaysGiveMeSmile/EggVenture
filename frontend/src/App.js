import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import './App.css';

const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Check if we should redirect to webapp.html
    if (location.pathname === '/app' || location.pathname === '/dashboard') {
      // Load webapp.html directly
      window.location.href = '/webapp.html';
      return;
    }

    // Check if we should redirect to profile.html
    if (location.pathname === '/profile') {
      window.location.href = '/profile.html';
      return;
    }

    // Set loading state
    setIsLoading(false);
  }, [location.pathname]);

  // While checking redirects
  if (isLoading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/index.html" />} />
      <Route path="*" element={<Navigate to="/index.html" />} />
    </Routes>
  );
};

export default App; 