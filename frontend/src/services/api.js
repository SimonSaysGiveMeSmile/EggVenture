import axios from 'axios';

// Base API URL - will use the proxy in development
const API_URL = process.env.NODE_ENV === 'production' 
  ? 'http://backend-server:8000' // Update with your production backend URL
  : '';

const API = {
  // Health check
  checkHealth: async () => {
    try {
      const response = await axios.get(`${API_URL}/api/health`);
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  },

  // User profile
  getUserProfile: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/api/user/${userId}/profile`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
      throw error;
    }
  },

  // User ratings
  getUserRatings: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/api/user/${userId}/progress/ratings`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user ratings:', error);
      throw error;
    }
  },

  // Update user ratings
  updateUserRatings: async (userId, ratingsData) => {
    try {
      const response = await axios.post(
        `${API_URL}/api/user/${userId}/progress/ratings`, 
        ratingsData
      );
      return response.data;
    } catch (error) {
      console.error('Failed to update user ratings:', error);
      throw error;
    }
  },

  // Get user todos
  getUserTodos: async (userId) => {
    try {
      const response = await axios.get(`${API_URL}/api/user/${userId}/progress/todos`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch user todos:', error);
      throw error;
    }
  }
};

export default API; 