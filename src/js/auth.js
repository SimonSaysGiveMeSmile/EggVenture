// Auth JavaScript for JobHatch

document.addEventListener('DOMContentLoaded', function() {
    // Modal elements
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const switchToLogin = document.getElementById('switchToLogin');
    const switchToSignup = document.getElementById('switchToSignup');
    const closeButtons = document.querySelectorAll('.close-modal');
    
    // Form elements
    const loginForm = loginModal.querySelector('form');
    const signupForm = signupModal.querySelector('form');
    
    // Event Listeners for opening modals
    loginBtn.addEventListener('click', function(e) {
        e.preventDefault();
        openModal(loginModal);
    });
    
    signupBtn.addEventListener('click', function(e) {
        e.preventDefault();
        openModal(signupModal);
    });
    
    // Event Listeners for closing modals
    closeButtons.forEach(button => {
        button.addEventListener('click', function() {
            closeAllModals();
        });
    });
    
    // Event Listeners for switching between modals
    switchToLogin.addEventListener('click', function(e) {
        e.preventDefault();
        closeModal(signupModal);
        setTimeout(() => {
            openModal(loginModal);
        }, 300);
    });
    
    switchToSignup.addEventListener('click', function(e) {
        e.preventDefault();
        closeModal(loginModal);
        setTimeout(() => {
            openModal(signupModal);
        }, 300);
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target === loginModal) {
            closeModal(loginModal);
        }
        if (e.target === signupModal) {
            closeModal(signupModal);
        }
    });
    
    // Handle login form submission
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        // Add form validation
        if (!validateEmail(email)) {
            showError('loginEmail', 'Please enter a valid email address');
            return;
        }
        
        if (password.length < 6) {
            showError('loginPassword', 'Password must be at least 6 characters');
            return;
        }
        
        // Simulate login (in a real app, this would call an API)
        simulateLogin(email, password);
    });
    
    // Handle signup form submission
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const fullName = document.getElementById('fullName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        // Add form validation
        if (fullName.trim() === '') {
            showError('fullName', 'Please enter your name');
            return;
        }
        
        if (!validateEmail(email)) {
            showError('signupEmail', 'Please enter a valid email address');
            return;
        }
        
        if (password.length < 6) {
            showError('signupPassword', 'Password must be at least 6 characters');
            return;
        }
        
        if (password !== confirmPassword) {
            showError('confirmPassword', 'Passwords do not match');
            return;
        }
        
        // Simulate signup (in a real app, this would call an API)
        simulateSignup(fullName, email, password);
    });
    
    // Handle social login
    const googleButtons = document.querySelectorAll('.btn-social.google');
    googleButtons.forEach(button => {
        button.addEventListener('click', function() {
            // In a real app, this would trigger Google OAuth
            simulateSocialLogin('Google');
        });
    });
});

// Helper Functions
function openModal(modal) {
    document.body.style.overflow = 'hidden';
    modal.classList.add('active');
    
    // Add animation classes
    setTimeout(() => {
        modal.style.display = 'flex';
    }, 10);
}

function closeModal(modal) {
    modal.classList.remove('active');
    
    // Remove animation classes after animation ends
    setTimeout(() => {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }, 300);
}

function closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        closeModal(modal);
    });
}

function validateEmail(email) {
    const re = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    return re.test(String(email).toLowerCase());
}

function showError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorElement = document.createElement('div');
    
    // Remove any existing error messages
    const existingError = input.parentElement.querySelector('.error-message');
    if (existingError) {
        existingError.remove();
    }
    
    // Create and add new error message
    errorElement.className = 'error-message';
    errorElement.textContent = message;
    errorElement.style.color = '#ff3860';
    errorElement.style.fontSize = '0.85rem';
    errorElement.style.marginTop = '5px';
    
    input.style.borderColor = '#ff3860';
    input.parentElement.appendChild(errorElement);
    
    // Clear error after 3 seconds
    setTimeout(() => {
        const currentError = input.parentElement.querySelector('.error-message');
        if (currentError) {
            currentError.remove();
            input.style.borderColor = '';
        }
    }, 3000);
}

// Simulate API calls (in a real app these would be actual API calls)
function simulateLogin(email, password) {
    // Show loading state
    showLoadingState();
    
    // Simulate API call delay
    setTimeout(() => {
        console.log('Logging in with:', email, password);
        
        // Simulate successful login
        closeAllModals();
        hideLoadingState();
        showSuccessMessage('Successfully logged in!');
        
        // In a real app, this would store tokens, redirect to dashboard, etc.
        // For this demo, we'll just show the onboarding flow
        document.getElementById('onboardingContainer').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }, 1500);
}

function simulateSignup(name, email, password) {
    // Show loading state
    showLoadingState();
    
    // Simulate API call delay
    setTimeout(() => {
        console.log('Signing up with:', name, email, password);
        
        // Simulate successful signup
        closeAllModals();
        hideLoadingState();
        showSuccessMessage('Account created successfully!');
        
        // In a real app, this would store tokens, redirect to dashboard, etc.
        // For this demo, we'll just show the onboarding flow
        document.getElementById('onboardingContainer').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }, 1500);
}

function simulateSocialLogin(provider) {
    // Show loading state
    showLoadingState();
    
    // Simulate API call delay
    setTimeout(() => {
        console.log('Social login with:', provider);
        
        // Simulate successful login
        closeAllModals();
        hideLoadingState();
        showSuccessMessage(`Successfully logged in with ${provider}!`);
        
        // In a real app, this would store tokens, redirect to dashboard, etc.
        // For this demo, we'll just show the onboarding flow
        document.getElementById('onboardingContainer').style.display = 'block';
        document.body.style.overflow = 'hidden';
    }, 1500);
}

// Loading and message functions
function showLoadingState() {
    // Create loading overlay
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'loading-overlay';
    loadingOverlay.style.position = 'fixed';
    loadingOverlay.style.top = '0';
    loadingOverlay.style.left = '0';
    loadingOverlay.style.width = '100%';
    loadingOverlay.style.height = '100%';
    loadingOverlay.style.backgroundColor = 'rgba(255, 255, 255, 0.7)';
    loadingOverlay.style.display = 'flex';
    loadingOverlay.style.alignItems = 'center';
    loadingOverlay.style.justifyContent = 'center';
    loadingOverlay.style.zIndex = '2000';
    
    // Create spinner
    const spinner = document.createElement('div');
    spinner.className = 'spinner';
    spinner.style.width = '40px';
    spinner.style.height = '40px';
    spinner.style.border = '4px solid #f3f3f3';
    spinner.style.borderTop = '4px solid var(--primary-color)';
    spinner.style.borderRadius = '50%';
    spinner.style.animation = 'spin 1s linear infinite';
    
    // Add spinner to overlay
    loadingOverlay.appendChild(spinner);
    
    // Add spinner animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);
    
    // Add overlay to body
    document.body.appendChild(loadingOverlay);
}

function hideLoadingState() {
    const loadingOverlay = document.querySelector('.loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.remove();
    }
}

function showSuccessMessage(message) {
    // Create toast message
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.textContent = message;
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.backgroundColor = '#4CAF50';
    toast.style.color = 'white';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = '4px';
    toast.style.boxShadow = '0 2px 10px rgba(0, 0, 0, 0.1)';
    toast.style.zIndex = '2000';
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.3s ease-in-out';
    
    // Add toast to body
    document.body.appendChild(toast);
    
    // Show toast
    setTimeout(() => {
        toast.style.opacity = '1';
    }, 10);
    
    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
} 