/**
 * API Service
 * 
 * Handles all API requests to the backend server
 */

// API configuration
const API_BASE_URL = 'http://localhost:8000/api';
const DEFAULT_USER_ID = 'user1';

/**
 * Common fetch wrapper with error handling
 * @param {string} url - The URL to fetch
 * @param {Object} options - Fetch options
 * @returns {Promise} - Promise resolving to JSON response
 */
function fetchWithErrorHandling(url, options = {}) {
    return fetch(url, options)
        .then(response => {
            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .catch(error => {
            console.error('API fetch error:', error);
            throw error;
        });
}

/**
 * Get user profile from API
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user profile data
 */
function getUserProfile(userId = DEFAULT_USER_ID) {
    return fetchWithErrorHandling(`${API_BASE_URL}/user/${userId}/profile`);
}

/**
 * Get user ratings from API
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user ratings data
 */
function getUserRatings(userId = DEFAULT_USER_ID) {
    return fetchWithErrorHandling(`${API_BASE_URL}/user/${userId}/progress/ratings`);
}

/**
 * Update user ratings
 * @param {string} userId - The user ID
 * @param {Object} ratingsData - The ratings data to update
 * @returns {Promise} - Promise resolving to response data
 */
function updateUserRatings(userId = DEFAULT_USER_ID, ratingsData) {
    return fetchWithErrorHandling(`${API_BASE_URL}/user/${userId}/progress/ratings`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(ratingsData),
    });
}

/**
 * Get user todos from API
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user todos data
 */
function getUserTodos(userId = DEFAULT_USER_ID) {
    return fetchWithErrorHandling(`${API_BASE_URL}/user/${userId}/progress/todos`);
}

/**
 * Parse resume PDF
 * @param {File} file - The PDF file to parse
 * @returns {Promise} - Promise resolving to parsed experiences
 */
function parseResume(file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return fetchWithErrorHandling(`${API_BASE_URL}/parse-resume`, {
        method: 'POST',
        body: formData,
    });
}

/**
 * Improve resume experiences
 * @param {Array} experiences - The experiences to improve
 * @returns {Promise} - Promise resolving to improved experiences
 */
function improveResume(experiences) {
    return fetchWithErrorHandling(`${API_BASE_URL}/improve-resume`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ experiences }),
    });
}

// Export all functions for use in other modules
window.apiService = {
    getUserProfile,
    getUserRatings,
    updateUserRatings,
    getUserTodos,
    parseResume,
    improveResume
}; 