/**
 * User Data Synchronization Utilities
 * Provides functions for loading and saving user data across the application
 */

// Global cache for user data to minimize repeat fetches
const dataCache = {
    profile: null,
    statusRatings: null,
    todos: null,
    jobs: null
};

// Base path for data access - change this for production deployment
const DATA_BASE_PATH = '';

/**
 * Load user profile data from backend
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user profile data
 */
function loadUserProfile(userId = 'user1') {
    // Check cache first
    if (dataCache.profile) {
        return Promise.resolve(dataCache.profile);
    }
    
    return fetch(`${DATA_BASE_PATH}/users/${userId}/profile/info.json`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load profile data: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            // Update cache
            dataCache.profile = data;
            return data;
        });
}

/**
 * Load user status ratings from backend
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user status ratings
 */
function loadUserStatusRatings(userId = 'user1') {
    // Check cache first
    if (dataCache.statusRatings) {
        return Promise.resolve(dataCache.statusRatings);
    }
    
    // Try to load from the primary location
    return fetch(`${DATA_BASE_PATH}/users/${userId}/progress/ratings.json`)
        .then(response => {
            if (!response.ok) {
                // If not found, try the fallback location
                return fetch(`${DATA_BASE_PATH}/users/${userId}/status_ratings/ratings.json`);
            }
            return response;
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load status ratings: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            // Update cache
            dataCache.statusRatings = data;
            return data;
        });
}

/**
 * Load user todos from backend
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user todos
 */
function loadUserTodos(userId = 'user1') {
    // Check cache first
    if (dataCache.todos) {
        return Promise.resolve(dataCache.todos);
    }
    
    return fetch(`${DATA_BASE_PATH}/users/${userId}/progress/todos.json`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load todos: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            // Update cache
            dataCache.todos = data;
            return data;
        });
}

/**
 * Load user job applications from backend
 * @param {string} userId - The user ID
 * @returns {Promise} - Promise resolving to user job applications
 */
function loadUserJobs(userId = 'user1') {
    // Check cache first
    if (dataCache.jobs) {
        return Promise.resolve(dataCache.jobs);
    }
    
    return fetch(`${DATA_BASE_PATH}/users/${userId}/jobs/tracking.json`)
        .then(response => {
            if (!response.ok) {
                throw new Error(`Failed to load jobs: ${response.status} ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            // Update cache
            dataCache.jobs = data;
            return data;
        });
}

/**
 * Save user status ratings to backend
 * @param {Object} statusData - The status data to save
 * @returns {Promise} - Promise resolving when save is complete
 */
function saveUserStatusRatings(statusData) {
    // Update cache immediately for faster UI updates
    dataCache.statusRatings = statusData;
    
    // In a real app, this would be an API call
    // For now, we'll simulate successful saving and just return the data
    console.log('Status ratings saved:', statusData);
    
    // Create a downloadable JSON file
    const jsonData = JSON.stringify(statusData, null, 2);
    const blob = new Blob([jsonData], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    
    // Create a downloadable link for the ratings.json file
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ratings.json';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    
    // Cleanup
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
    
    return Promise.resolve(statusData);
}

/**
 * Clear the data cache to force fresh loads
 */
function clearDataCache() {
    dataCache.profile = null;
    dataCache.statusRatings = null;
    dataCache.todos = null;
    dataCache.jobs = null;
    console.log('Data cache cleared');
}

// Make functions globally available
window.loadUserProfile = loadUserProfile;
window.loadUserStatusRatings = loadUserStatusRatings;
window.loadUserTodos = loadUserTodos;
window.saveUserStatusRatings = saveUserStatusRatings;
window.clearDataCache = clearDataCache; 