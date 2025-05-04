// Status Radar Chart Implementation
class StatusRadarChart {
    constructor(canvasId, userData) {
        this.canvasId = canvasId;
        this.userData = userData;
        this.chart = null;
    }

    render() {
        // Make sure Chart is defined and wait for DOM to be ready
        if (typeof Chart === 'undefined') {
            console.error('Chart.js is not loaded');
            return;
        }
        
        const canvas = document.getElementById(this.canvasId);
        if (!canvas) {
            console.error('Canvas element not found:', this.canvasId);
            return;
        }
        
        const ctx = canvas.getContext('2d');
        
        // If chart already exists, destroy it before creating a new one
        if (this.chart) {
            this.chart.destroy();
        }
        
        // Create chart data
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
                    this.userData.technicalSkills || 0, 
                    this.userData.interviewPreparation || 0, 
                    this.userData.resumeReadiness || 0, 
                    this.userData.jobSearchActivity || 0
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
        
        // Chart options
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
                    }
                }
            },
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        };
        
        // Create new Chart.js radar chart
        try {
            this.chart = new Chart(ctx, {
                type: 'radar',
                data: chartData,
                options: options
            });
            console.log('Chart rendered successfully');
        } catch (error) {
            console.error('Error rendering chart:', error);
        }
    }
}

// IndexedDB setup for user data
class UserDataStorage {
    constructor() {
        this.dbName = 'jobHatchDB';
        this.dbVersion = 1;
        this.db = null;
        this.initDB();
    }
    
    initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(this.dbName, this.dbVersion);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Create object stores if they don't exist
                if (!db.objectStoreNames.contains('users')) {
                    const usersStore = db.createObjectStore('users', { keyPath: 'id' });
                    usersStore.createIndex('username', 'username', { unique: true });
                }
                
                if (!db.objectStoreNames.contains('statusRatings')) {
                    const statusStore = db.createObjectStore('statusRatings', { keyPath: 'userId' });
                }
                
                if (!db.objectStoreNames.contains('resumes')) {
                    const resumesStore = db.createObjectStore('resumes', { keyPath: 'id' });
                    resumesStore.createIndex('userId', 'userId', { unique: false });
                }
                
                if (!db.objectStoreNames.contains('jobs')) {
                    const jobsStore = db.createObjectStore('jobs', { keyPath: 'id' });
                    jobsStore.createIndex('userId', 'userId', { unique: false });
                }
                
                if (!db.objectStoreNames.contains('coverLetters')) {
                    const coverLettersStore = db.createObjectStore('coverLetters', { keyPath: 'id' });
                    coverLettersStore.createIndex('userId', 'userId', { unique: false });
                }
                
                if (!db.objectStoreNames.contains('progress')) {
                    const progressStore = db.createObjectStore('progress', { keyPath: 'userId' });
                }
            };
            
            request.onsuccess = (event) => {
                this.db = event.target.result;
                console.log('IndexedDB initialized successfully');
                resolve();
            };
            
            request.onerror = (event) => {
                console.error('Error initializing IndexedDB:', event.target.error);
                reject(event.target.error);
            };
        });
    }
    
    getUserStatusRatings(userId) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                return this.initDB().then(() => this.getUserStatusRatings(userId));
            }
            
            const transaction = this.db.transaction(['statusRatings'], 'readonly');
            const store = transaction.objectStore('statusRatings');
            const request = store.get(userId);
            
            request.onsuccess = (event) => {
                const result = event.target.result || {
                    userId,
                    technicalSkills: 0,
                    interviewPreparation: 0,
                    resumeReadiness: 0,
                    jobSearchActivity: 0
                };
                resolve(result);
            };
            
            request.onerror = (event) => {
                console.error('Error getting user status ratings:', event.target.error);
                reject(event.target.error);
            };
        });
    }
    
    updateUserStatusRatings(userId, ratings) {
        return new Promise((resolve, reject) => {
            if (!this.db) {
                return this.initDB().then(() => this.updateUserStatusRatings(userId, ratings));
            }
            
            const transaction = this.db.transaction(['statusRatings'], 'readwrite');
            const store = transaction.objectStore('statusRatings');
            
            // Add timestamp to the ratings data
            const ratingData = {
                userId,
                ...ratings,
                lastUpdated: new Date().toISOString()
            };
            
            const request = store.put(ratingData);
            
            request.onsuccess = () => {
                // Also save to file system folder 
                // In a real implementation, this would be handled by server-side code
                console.log('User status ratings updated successfully');
                
                // Update summary card values
                this.updateSummaryCards(ratings);
                
                resolve();
            };
            
            request.onerror = (event) => {
                console.error('Error updating user status ratings:', event.target.error);
                reject(event.target.error);
            };
        });
    }
    
    // Update summary cards with current values
    updateSummaryCards(ratings) {
        // Update the summary cards with the current ratings
        document.querySelectorAll('.status-summary-item').forEach(item => {
            const title = item.querySelector('.status-summary-title').textContent.trim();
            const valueElement = item.querySelector('.status-summary-value');
            
            if (title === 'Technical Skills' && valueElement) {
                valueElement.textContent = `${ratings.technicalSkills}/10`;
            } else if (title === 'Interview Preparation' && valueElement) {
                valueElement.textContent = `${ratings.interviewPreparation}/10`;
            } else if (title === 'Resume Readiness' && valueElement) {
                valueElement.textContent = `${ratings.resumeReadiness}/10`;
            } else if (title === 'Job Search Activity' && valueElement) {
                valueElement.textContent = `${ratings.jobSearchActivity}/10`;
            }
        });
    }
    
    // Methods for folder management - simulated for demonstration
    createUserFolder(userId) {
        console.log(`Creating folder structure for user: ${userId}`);
        // In a real implementation, this would be a server-side API call 
        // to create the folder structure for the user
        return Promise.resolve({
            userId,
            folders: [
                `users/${userId}/experiences`,
                `users/${userId}/resumes`,
                `users/${userId}/jobs`,
                `users/${userId}/cover_letters`,
                `users/${userId}/status_ratings`,
                `users/${userId}/progress`
            ]
        });
    }
}

// Initialize when document loads
document.addEventListener('DOMContentLoaded', () => {
    console.log("StatusChart.js: DOM fully loaded");
    
    setTimeout(() => {
        initializeChart();
    }, 300); // Small delay to ensure Chart.js is fully loaded
});

function initializeChart() {
    const userStorage = new UserDataStorage();
    
    // For demo purposes, use a fixed user ID
    const currentUserId = 'user1';
    
    // Load the user's status ratings and render the chart
    userStorage.getUserStatusRatings(currentUserId)
        .then(ratings => {
            if (document.getElementById('userStatusChart')) {
                console.log("Canvas element found, initializing chart with data:", ratings);
                const chart = new StatusRadarChart('userStatusChart', ratings);
                chart.render();
                
                // Set up event listeners for rating updates
                setupRatingControls(currentUserId, ratings, userStorage, chart);
                
                // Update summary cards with the loaded data
                userStorage.updateSummaryCards(ratings);
            } else {
                console.error("Canvas element 'userStatusChart' not found");
            }
        })
        .catch(error => {
            console.error('Error loading user status ratings:', error);
        });
}

// Function to set up rating control interaction
function setupRatingControls(userId, ratings, storage, chart) {
    const ratingSliders = document.querySelectorAll('.status-rating-slider');
    
    ratingSliders.forEach(slider => {
        const category = slider.dataset.category;
        slider.value = ratings[category] || 0;
        
        // Update display value
        const displayEl = document.querySelector(`#${category}Rating`);
        if (displayEl) {
            displayEl.textContent = slider.value;
        }
        
        // Add event listener
        slider.addEventListener('input', () => {
            if (displayEl) {
                displayEl.textContent = slider.value;
            }
            
            // Update ratings object
            ratings[category] = parseInt(slider.value, 10);
            
            // Update chart
            if (chart) {
                chart.userData = ratings;
                chart.render();
            }
        });
        
        slider.addEventListener('change', () => {
            // Save to storage when slider is released
            storage.updateUserStatusRatings(userId, ratings)
                .catch(error => {
                    console.error('Error saving rating update:', error);
                });
        });
    });
    
    // Set up save button event listener
    const saveButton = document.getElementById('saveRatingsBtn');
    if (saveButton) {
        saveButton.addEventListener('click', () => {
            storage.updateUserStatusRatings(userId, ratings)
                .then(() => {
                    // Show success message
                    showSuccessToast('Your status has been updated!');
                })
                .catch(error => {
                    console.error('Error saving rating update:', error);
                    showErrorToast('Failed to update your status. Please try again.');
                });
        });
    }
}

// Helper function to show success toast
function showSuccessToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast success-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Helper function to show error toast
function showErrorToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast error-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Export for use in other modules
window.JobHatch = window.JobHatch || {};
window.JobHatch.StatusRadarChart = StatusRadarChart;
window.JobHatch.UserDataStorage = UserDataStorage; 