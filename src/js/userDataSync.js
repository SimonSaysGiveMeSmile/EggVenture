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

// API base URL - Change this when deploying to Vercel
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? '' // For local development, use relative URLs
    : ''; // For production, it will use relative URLs too (same domain)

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
    
    return fetch(`${API_BASE_URL}/users/${userId}/profile/info.json`)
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
    
    // Try to load from the new progress folder location first
    return fetch(`${API_BASE_URL}/users/${userId}/progress/ratings.json`)
        .then(response => {
            if (!response.ok) {
                // If not found, try the old location as fallback
                return fetch(`${API_BASE_URL}/users/${userId}/status_ratings/current.json`);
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
    
    return fetch(`${API_BASE_URL}/users/${userId}/progress/todos.json`)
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
    
    return fetch(`${API_BASE_URL}/users/${userId}/jobs/tracking.json`)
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
 * @param {string} userId - The user ID
 * @param {string} [filePath] - Optional custom file path for saving
 * @returns {Promise} - Promise resolving when save is complete
 */
function saveUserStatusRatings(statusData, userId = 'user1', filePath = null) {
    // First, load the current data to preserve history
    return loadUserStatusRatings(userId)
        .then(currentData => {
            // Prepare the updated data object
            const newEntry = {
                date: statusData.lastUpdated,
                technicalSkills: statusData.technicalSkills,
                interviewPreparation: statusData.interviewPreparation,
                resumeReadiness: statusData.resumeReadiness,
                jobSearchActivity: statusData.jobSearchActivity
            };
            
            // Get existing history or create a new array
            const history = currentData.history || [];
            
            // Create updated data with all fields explicitly defined
            const updatedData = {
                userId: userId,
                technicalSkills: statusData.technicalSkills,
                interviewPreparation: statusData.interviewPreparation,
                resumeReadiness: statusData.resumeReadiness,
                jobSearchActivity: statusData.jobSearchActivity,
                lastUpdated: statusData.lastUpdated,
                history: [...history, newEntry]
            };
            
            // Update cache immediately
            dataCache.statusRatings = updatedData;
            
            // Determine the file path to save to
            const savePath = filePath || `${userId}/progress/ratings.json`;
            
            // Use the API to save the data
            return fetch(`${API_BASE_URL}/api/users?path=${savePath}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedData)
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Failed to save status ratings: ${response.status} ${response.statusText}`);
                }
                return response.json();
            })
            .then(() => {
                // Return the updated data for UI updates
                return updatedData;
            })
            .catch(error => {
                console.error("Error saving to API:", error);
                // Fall back to localStorage
                try {
                    localStorage.setItem(`userData_${savePath}`, JSON.stringify(updatedData));
                    console.log(`Data saved to localStorage as fallback for ${savePath}`);
                    return updatedData;
                } catch (e) {
                    console.error('Error saving to localStorage:', e);
                    throw error;
                }
            });
        });
}

/**
 * Clear the data cache to force fresh loads
 */
function clearDataCache() {
    dataCache.profile = null;
    dataCache.statusRatings = null;
    dataCache.todos = null;
    dataCache.jobs = null;
} 