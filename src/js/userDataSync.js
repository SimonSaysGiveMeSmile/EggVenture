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
    
    return fetch(`users/${userId}/profile/info.json`)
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
    
    return fetch(`users/${userId}/status_ratings/current.json`)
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
    
    return fetch(`users/${userId}/progress/todos.json`)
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
    
    return fetch(`users/${userId}/jobs/tracking.json`)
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
 * @returns {Promise} - Promise resolving when save is complete
 */
function saveUserStatusRatings(statusData, userId = 'user1') {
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
            
            // Create updated data with all fields explicitly defined
            const updatedData = {
                userId: userId,
                technicalSkills: statusData.technicalSkills,
                interviewPreparation: statusData.interviewPreparation,
                resumeReadiness: statusData.resumeReadiness,
                jobSearchActivity: statusData.jobSearchActivity,
                lastUpdated: statusData.lastUpdated,
                history: [...currentData.history, newEntry]
            };
            
            // Update cache immediately
            dataCache.statusRatings = updatedData;
            
            // First, try to use the Fetch API for modern browsers
            return saveToBackend(updatedData, `users/${userId}/status_ratings/current.json`)
                .then(() => {
                    // Return the updated data for UI updates
                    return updatedData;
                })
                .catch(error => {
                    console.error("Error saving with fetch:", error);
                    
                    // Fall back to using XMLHttpRequest
                    return saveWithXHR(updatedData, `users/${userId}/status_ratings/current.json`)
                        .then(() => updatedData);
                });
        });
}

/**
 * Save data to backend using fetch API
 * @param {Object} data - The data to save
 * @param {string} url - The URL to save to
 * @returns {Promise} - Promise resolving when save is complete
 */
function saveToBackend(data, url) {
    return fetch(url, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data, null, 2)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Error saving data: ${response.status} ${response.statusText}`);
        }
        return response;
    });
}

/**
 * Save data using XMLHttpRequest (compatibility fallback)
 * @param {Object} data - The data to save
 * @param {string} url - The URL to save to
 * @returns {Promise} - Promise resolving when save is complete
 */
function saveWithXHR(data, url) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', url, true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        
        xhr.onreadystatechange = function() {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    resolve();
                } else {
                    // If server-side saving fails, store locally as a fallback
                    try {
                        localStorage.setItem('userData_' + url.replace(/\//g, '_'), JSON.stringify(data));
                        console.log(`Data saved to localStorage as fallback for ${url}`);
                        resolve();
                    } catch (e) {
                        console.error('Error saving to localStorage:', e);
                        // Create a downloadable file as last resort
                        createDownloadableFile(data, url.split('/').pop());
                        reject(new Error(`Failed to save data to ${url}`));
                    }
                }
            }
        };
        
        xhr.onerror = function() {
            reject(new Error("XHR request failed"));
        };
        
        xhr.send(JSON.stringify(data, null, 2));
    });
}

/**
 * Create a downloadable file with data (last resort fallback)
 * @param {Object} data - The data to save
 * @param {string} filename - The filename to use
 */
function createDownloadableFile(data, filename) {
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    console.log(`To download the updated data, copy and paste this URL in your browser: ${url}`);
    console.log(`Or, manually copy this JSON and save it to ${filename}:`);
    console.log(dataStr);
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