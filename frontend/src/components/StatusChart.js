import React, { useEffect, useState, useRef } from 'react';
import Chart from 'chart.js/auto';
import API from '../services/api';

const StatusChart = ({ userId = 'user1' }) => {
  const [ratings, setRatings] = useState({
    technicalSkills: 0,
    interviewPreparation: 0,
    resumeReadiness: 0,
    jobSearchActivity: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const chartRef = useRef(null);
  const canvasRef = useRef(null);

  // Load user ratings data from API
  useEffect(() => {
    const fetchRatings = async () => {
      try {
        setLoading(true);
        const data = await API.getUserRatings(userId);
        setRatings({
          technicalSkills: data.technicalSkills || 0,
          interviewPreparation: data.interviewPreparation || 0,
          resumeReadiness: data.resumeReadiness || 0,
          jobSearchActivity: data.jobSearchActivity || 0
        });
        setError(null);
      } catch (err) {
        console.error('Failed to load ratings:', err);
        setError('Could not load your status data. Using default values.');
        // Keep using the default values set in useState
      } finally {
        setLoading(false);
      }
    };

    fetchRatings();
  }, [userId]);

  // Initialize and update chart when ratings change
  useEffect(() => {
    if (!canvasRef.current) return;

    // Destroy existing chart if it exists
    if (chartRef.current) {
      chartRef.current.destroy();
    }

    const ctx = canvasRef.current.getContext('2d');
    
    const chartData = {
      labels: [
        'Technical Skills',
        'Interview Preparation',
        'Resume Readiness',
        'Job Search Activity'
      ],
      datasets: [{
        label: 'Your Skills',
        data: [
          ratings.technicalSkills,
          ratings.interviewPreparation,
          ratings.resumeReadiness,
          ratings.jobSearchActivity
        ],
        backgroundColor: 'rgba(92, 147, 237, 0.2)',
        borderColor: 'rgba(92, 147, 237, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(92, 147, 237, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(92, 147, 237, 1)'
      }]
    };
    
    const options = {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: {
            display: true
          },
          suggestedMin: 0,
          suggestedMax: 10,
          ticks: {
            stepSize: 2,
            backdropColor: 'transparent'
          },
          pointLabels: {
            font: {
              size: 12
            }
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: false
        }
      }
    };
    
    // Create the chart
    chartRef.current = new Chart(ctx, {
      type: 'radar',
      data: chartData,
      options: options
    });
    
    return () => {
      // Cleanup chart on component unmount
      if (chartRef.current) {
        chartRef.current.destroy();
      }
    };
  }, [ratings]);

  // Handle refresh button click
  const handleRefresh = async () => {
    try {
      setLoading(true);
      const data = await API.getUserRatings(userId);
      setRatings({
        technicalSkills: data.technicalSkills || 0,
        interviewPreparation: data.interviewPreparation || 0,
        resumeReadiness: data.resumeReadiness || 0,
        jobSearchActivity: data.jobSearchActivity || 0
      });
      setError(null);
    } catch (err) {
      console.error('Failed to refresh ratings:', err);
      setError('Could not refresh your status data.');
    } finally {
      setLoading(false);
    }
  };

  // Handle saving updated ratings
  const handleSaveRatings = async (updatedRatings) => {
    try {
      setLoading(true);
      const dataToSave = {
        ...updatedRatings,
        lastUpdated: new Date().toISOString()
      };
      
      await API.updateUserRatings(userId, dataToSave);
      setRatings(updatedRatings);
      setError(null);
    } catch (err) {
      console.error('Failed to save ratings:', err);
      setError('Could not save your status data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="status-chart-container">
      <div className="status-chart-header">
        <h2>Your Job Readiness Status</h2>
        <div className="status-actions">
          <button 
            className={`refresh-chart-btn ${loading ? 'refreshing' : ''}`} 
            onClick={handleRefresh} 
            disabled={loading}
          >
            <i className="fas fa-sync-alt"></i>
          </button>
          <button className="update-status-btn" id="updateStatusBtn">
            <i className="fas fa-edit"></i> Update Status
          </button>
        </div>
      </div>
      
      {error && (
        <div className="error-message">{error}</div>
      )}
      
      <div className="status-chart-content">
        <div className="radar-chart-wrapper" style={{ width: '100%', maxWidth: '450px', height: '300px' }}>
          <canvas ref={canvasRef} width="450" height="300"></canvas>
        </div>
      </div>
      
      {/* Status Summary Section */}
      <div className="status-summary">
        <div className="status-summary-item">
          <div className="status-summary-header">
            <div className="status-summary-icon">
              <i className="fas fa-code"></i>
            </div>
            <div className="status-summary-title">Technical Skills</div>
          </div>
          <div className="status-summary-value">{ratings.technicalSkills}/10</div>
          <p className="status-summary-description">
            {ratings.technicalSkills < 5 ? 'Keep practicing your technical skills' : 'Your technical skills are progressing well'}
          </p>
        </div>
        
        <div className="status-summary-item">
          <div className="status-summary-header">
            <div className="status-summary-icon">
              <i className="fas fa-comments"></i>
            </div>
            <div className="status-summary-title">Interview Preparation</div>
          </div>
          <div className="status-summary-value">{ratings.interviewPreparation}/10</div>
          <p className="status-summary-description">
            {ratings.interviewPreparation < 5 ? 'Prepare for common technical questions' : 'Your interview preparation is strong'}
          </p>
        </div>
        
        <div className="status-summary-item">
          <div className="status-summary-header">
            <div className="status-summary-icon">
              <i className="fas fa-file-alt"></i>
            </div>
            <div className="status-summary-title">Resume Readiness</div>
          </div>
          <div className="status-summary-value">{ratings.resumeReadiness}/10</div>
          <p className="status-summary-description">
            {ratings.resumeReadiness < 5 ? 'Your resume needs work' : 'Your resume is looking good'}
          </p>
        </div>
        
        <div className="status-summary-item">
          <div className="status-summary-header">
            <div className="status-summary-icon">
              <i className="fas fa-search"></i>
            </div>
            <div className="status-summary-title">Job Search Activity</div>
          </div>
          <div className="status-summary-value">{ratings.jobSearchActivity}/10</div>
          <p className="status-summary-description">
            {ratings.jobSearchActivity < 5 ? 'Increase your application rate' : 'Great job on your application activity'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StatusChart; 