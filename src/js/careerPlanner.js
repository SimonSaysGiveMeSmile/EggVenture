/**
 * Career Planner JavaScript Module
 * This module handles the career planning functionality including:
 * - Form interactions
 * - API calls to GPT for personalized career planning
 * - Rendering and managing the career plan
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('Career Planner module loaded');
    
    // DOM Elements
    const generatePlanBtn = document.getElementById('generatePlanBtn');
    const regeneratePlanBtn = document.getElementById('regeneratePlanBtn');
    const regeneratePlanBanner = document.querySelector('.regenerate-plan-banner');
    const startPlanBtn = document.getElementById('startPlanBtn');
    const planEmptyState = document.getElementById('planEmptyState');
    const planGeneratorForm = document.getElementById('planGeneratorForm');
    const closePlanFormBtn = document.getElementById('closePlanFormBtn');
    const cancelPlanBtn = document.getElementById('cancelPlanBtn');
    const createPlanBtn = document.getElementById('createPlanBtn');
    const planLoading = document.getElementById('planLoading');
    const careerPlanContainer = document.getElementById('careerPlanContainer');
    const editPlanBtn = document.getElementById('editPlanBtn');
    const savePlanPDFBtn = document.getElementById('savePlanPDFBtn');
    const sharePlanBtn = document.getElementById('sharePlanBtn');
    const addToTodosBtn = document.getElementById('addToTodosBtn');
    const plannerTabs = document.querySelectorAll('.planner-tab');
    const careerDeadlinesContainer = document.getElementById('careerDeadlinesContainer');
    const deadlineCheckboxes = document.querySelectorAll('.deadline-checkbox input[type="checkbox"]');
    
    // Form fields
    const shortTermGoalInput = document.getElementById('shortTermGoal');
    const longTermGoalInput = document.getElementById('longTermGoal');
    const dreamRoleInput = document.getElementById('dreamRole');
    const dreamCompanyInput = document.getElementById('dreamCompany');
    const careerChallengesInput = document.getElementById('careerChallenges');
    const workPreferencesInput = document.getElementById('workPreferences');
    
    // Plan components
    const planSummaryTitle = document.getElementById('planSummaryTitle');
    const planSummaryText = document.getElementById('planSummaryText');
    const shortTermGoalsList = document.getElementById('shortTermGoalsList');
    const midTermGoalsList = document.getElementById('midTermGoalsList');
    const longTermGoalsList = document.getElementById('longTermGoalsList');
    const skillsGapRecommendations = document.getElementById('skillsGapRecommendations');
    const actionItemsList = document.getElementById('actionItemsList');
    const resourcesList = document.getElementById('resourcesList');
    
    // Career planner state
    let careerPlanData = null;
    let userProfile = null;
    let userRatings = null;
    let userTodos = null;
    
    // Event Listeners
    if (generatePlanBtn) {
        generatePlanBtn.addEventListener('click', function() {
            showPlanForm();
        });
    }
    
    if (regeneratePlanBtn) {
        regeneratePlanBtn.addEventListener('click', function() {
            if (careerPlanData) {
                // If we have existing plan data, just show the loading and regenerate
                planEmptyState.style.display = 'none';
                careerPlanContainer.style.display = 'none';
                planLoading.style.display = 'flex';
                
                // Add a slight delay to simulate regeneration
                setTimeout(() => {
                    generateCareerPlan();
                }, 1000);
            } else {
                // If no plan exists yet, show the form
                showPlanForm();
            }
        });
    }
    
    if (regeneratePlanBanner) {
        regeneratePlanBanner.addEventListener('click', function() {
            if (regeneratePlanBtn) {
                regeneratePlanBtn.click();
            }
        });
    }
    
    if (plannerTabs && plannerTabs.length > 0) {
        plannerTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Remove active class from all tabs
                plannerTabs.forEach(t => t.classList.remove('active'));
                
                // Add active class to clicked tab
                this.classList.add('active');
                
                // Handle tab content switching
                const tabText = this.querySelector('span').textContent.trim();
                
                if (tabText === 'Planner') {
                    if (careerPlanContainer) careerPlanContainer.style.display = 'block';
                    if (careerDeadlinesContainer) careerDeadlinesContainer.style.display = 'block';
                } else if (tabText === 'Shortlisted Colleges') {
                    // This would be where you'd show college content
                    // For now, we'll just hide the planner content
                    if (careerPlanContainer) careerPlanContainer.style.display = 'none';
                    if (careerDeadlinesContainer) careerDeadlinesContainer.style.display = 'none';
                    
                    // Show a message that this feature is coming soon
                    const plannerContent = document.querySelector('.planner-content');
                    if (plannerContent) {
                        const comingSoonMsg = document.createElement('div');
                        comingSoonMsg.className = 'coming-soon-message';
                        comingSoonMsg.innerHTML = `
                            <div class="coming-soon-icon">
                                <i class="fas fa-university"></i>
                            </div>
                            <h3>College Shortlisting Coming Soon</h3>
                            <p>We're building a powerful tool to help you find and track your dream colleges.</p>
                        `;
                        
                        // Remove any existing message
                        const existingMsg = plannerContent.querySelector('.coming-soon-message');
                        if (existingMsg) plannerContent.removeChild(existingMsg);
                        
                        // Add new message
                        plannerContent.appendChild(comingSoonMsg);
                    }
                }
            });
        });
    }
    
    if (deadlineCheckboxes && deadlineCheckboxes.length > 0) {
        deadlineCheckboxes.forEach(checkbox => {
            checkbox.addEventListener('change', function() {
                const deadlineItem = this.closest('.deadlines-list');
                if (this.checked) {
                    deadlineItem.classList.add('completed');
                    
                    // Show success message
                    showSuccessMessage('Deadline marked as complete!');
                    
                    // In a real app, this would also update the backend
                    console.log('Deadline completed:', this.id);
                } else {
                    deadlineItem.classList.remove('completed');
                }
            });
        });
    }
    
    if (startPlanBtn) {
        startPlanBtn.addEventListener('click', function() {
            showPlanForm();
        });
    }
    
    if (closePlanFormBtn) {
        closePlanFormBtn.addEventListener('click', function() {
            hidePlanForm();
        });
    }
    
    if (cancelPlanBtn) {
        cancelPlanBtn.addEventListener('click', function() {
            hidePlanForm();
        });
    }
    
    if (createPlanBtn) {
        createPlanBtn.addEventListener('click', function() {
            generateCareerPlan();
        });
    }
    
    if (editPlanBtn) {
        editPlanBtn.addEventListener('click', function() {
            showPlanForm();
        });
    }
    
    if (savePlanPDFBtn) {
        savePlanPDFBtn.addEventListener('click', function() {
            savePlanAsPDF();
        });
    }
    
    if (sharePlanBtn) {
        sharePlanBtn.addEventListener('click', function() {
            sharePlan();
        });
    }
    
    if (addToTodosBtn) {
        addToTodosBtn.addEventListener('click', function() {
            addPlanToTodos();
        });
    }
    
    // Initialize Career Planner tab
    initCareerPlanner();
    
    /**
     * Initialize the career planner
     * Load user data and check for existing plans
     */
    function initCareerPlanner() {
        // Load user profile data
        loadUserData()
            .then(() => {
                // Display user ratings in the skills assessment section
                updateSkillsRatingsDisplay();
                
                // Auto-fill form with user data if available
                prefillFormWithUserData();
                
                // Check for existing career plan and display if available
                checkForExistingPlan();
            })
            .catch(error => {
                console.error('Error initializing career planner:', error);
                showErrorMessage('Failed to load your data. Please try again later.');
            });
    }
    
    /**
     * Update skills ratings display with the user's current ratings
     */
    function updateSkillsRatingsDisplay() {
        if (!userRatings) return;
        
        // Update technical skills rating
        const technicalRating = document.getElementById('technicalRating');
        if (technicalRating) {
            technicalRating.textContent = userRatings.technicalSkills;
            const ratingFill = technicalRating.closest('.skill-rating-item').querySelector('.rating-fill');
            if (ratingFill) {
                ratingFill.style.width = `${(userRatings.technicalSkills / 5) * 100}%`;
            }
        }
        
        // Update interview preparation rating
        const interviewRating = document.getElementById('interviewRating');
        if (interviewRating) {
            interviewRating.textContent = userRatings.interviewPreparation;
            const ratingFill = interviewRating.closest('.skill-rating-item').querySelector('.rating-fill');
            if (ratingFill) {
                ratingFill.style.width = `${(userRatings.interviewPreparation / 5) * 100}%`;
            }
        }
        
        // Update resume readiness rating
        const resumeRating = document.getElementById('resumeRating');
        if (resumeRating) {
            resumeRating.textContent = userRatings.resumeReadiness;
            const ratingFill = resumeRating.closest('.skill-rating-item').querySelector('.rating-fill');
            if (ratingFill) {
                ratingFill.style.width = `${(userRatings.resumeReadiness / 5) * 100}%`;
            }
        }
        
        // Update job search activity rating
        const jobSearchRating = document.getElementById('jobSearchRating');
        if (jobSearchRating) {
            jobSearchRating.textContent = userRatings.jobSearchActivity;
            const ratingFill = jobSearchRating.closest('.skill-rating-item').querySelector('.rating-fill');
            if (ratingFill) {
                ratingFill.style.width = `${(userRatings.jobSearchActivity / 5) * 100}%`;
            }
        }
    }
    
    /**
     * Load all relevant user data
     */
    function loadUserData() {
        return Promise.all([
            loadUserProfile(),
            loadUserStatusRatings(),
            loadUserTodos()
        ])
        .then(results => {
            [userProfile, userRatings, userTodos] = results;
            console.log('All user data loaded successfully');
            return { userProfile, userRatings, userTodos };
        });
    }
    
    /**
     * Load user profile data
     * @returns {Promise<Object>} User profile data
     */
    function loadUserProfile() {
        return fetch('users/user1/profile/info.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load user profile');
                }
                return response.json();
            })
            .then(data => {
                console.log('User profile loaded successfully');
                return data;
            })
            .catch(error => {
                console.error('Error loading user profile:', error);
                // Return a minimal profile in case of error
                return {
                    userId: 'user1',
                    fullName: 'Simon Johnson',
                    profession: 'Software Developer',
                    skills: ['JavaScript', 'HTML/CSS']
                };
            });
    }
    
    /**
     * Load user status ratings
     * @returns {Promise<Object>} User ratings data
     */
    function loadUserStatusRatings() {
        return fetch('users/user1/progress/ratings.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load user ratings');
                }
                return response.json();
            })
            .then(data => {
                console.log('User ratings loaded successfully');
                return data;
            })
            .catch(error => {
                console.error('Error loading user ratings:', error);
                // Return default ratings in case of error
                return {
                    userId: 'user1',
                    technicalSkills: 3,
                    interviewPreparation: 2,
                    resumeReadiness: 2,
                    jobSearchActivity: 1
                };
            });
    }
    
    /**
     * Load user todos
     * @returns {Promise<Object>} User todos data
     */
    function loadUserTodos() {
        return fetch('users/user1/progress/todos.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load user todos');
                }
                return response.json();
            })
            .then(data => {
                console.log('User todos loaded successfully');
                return data;
            })
            .catch(error => {
                console.error('Error loading user todos:', error);
                // Return empty todos in case of error
                return {
                    userId: 'user1',
                    todos: [],
                    lastUpdated: new Date().toISOString()
                };
            });
    }
    
    /**
     * Show the career plan form with enhanced animations
     */
    function showPlanForm() {
        planEmptyState.style.display = 'none';
        careerPlanContainer.style.display = 'none';
        planGeneratorForm.style.display = 'block';
        
        // Add entrance animation
        planGeneratorForm.classList.add('form-entrance');
        setTimeout(() => {
            planGeneratorForm.classList.remove('form-entrance');
        }, 500);
    }
    
    /**
     * Hide the career plan form
     */
    function hidePlanForm() {
        planGeneratorForm.style.display = 'none';
        
        // Show empty state or plan based on availability
        if (careerPlanData) {
            careerPlanContainer.style.display = 'block';
        } else {
            planEmptyState.style.display = 'flex';
        }
    }
    
    /**
     * Pre-fill the plan form with user profile data
     */
    function prefillFormWithUserData() {
        if (!userProfile) return;
        
        // Pre-fill dream role with current profession if available
        if (userProfile.profession) {
            dreamRoleInput.value = userProfile.profession;
        }
        
        // We can add more pre-fill logic based on user profile
    }
    
    /**
     * Check for existing career plan and display if available
     */
    function checkForExistingPlan() {
        fetch('users/user1/progress/career_plan.json')
            .then(response => {
                if (!response.ok) {
                    // No existing plan found, show empty state
                    planEmptyState.style.display = 'flex';
                    return null;
                }
                return response.json();
            })
            .then(data => {
                if (data) {
                    careerPlanData = data;
                    renderCareerPlan(data);
                    careerPlanContainer.style.display = 'block';
                    planEmptyState.style.display = 'none';
                }
            })
            .catch(error => {
                console.error('Error checking for existing plan:', error);
                planEmptyState.style.display = 'flex';
            });
    }
    
    /**
     * Generate career plan based on form data and user profile
     * Enhanced to show loading tasks and animations
     */
    function generateCareerPlan() {
        // Validate form data
        if (!validatePlanForm()) {
            return;
        }
        
        // Show loading state
        planGeneratorForm.style.display = 'none';
        planLoading.style.display = 'flex';
        
        // Simulate the loading tasks progression
        const loadingTasks = planLoading.querySelectorAll('.loading-task');
        if (loadingTasks && loadingTasks.length > 0) {
            // First task already complete
            
            // After 2 seconds, show the second task as complete
            setTimeout(() => {
                loadingTasks[1].classList.remove('in-progress');
                loadingTasks[1].querySelector('i').classList.remove('fa-spinner', 'fa-spin');
                loadingTasks[1].querySelector('i').classList.add('fa-check-circle');
                
                // Start the third task
                loadingTasks[2].classList.remove('pending');
                loadingTasks[2].classList.add('in-progress');
                loadingTasks[2].querySelector('i').classList.remove('fa-circle');
                loadingTasks[2].querySelector('i').classList.add('fa-spinner', 'fa-spin');
                
                // After 3 more seconds, complete the third task and finish loading
                setTimeout(() => {
                    loadingTasks[2].classList.remove('in-progress');
                    loadingTasks[2].querySelector('i').classList.remove('fa-spinner', 'fa-spin');
                    loadingTasks[2].querySelector('i').classList.add('fa-check-circle');
                    
                    // Now call the actual plan generation
                    generatePlanContent();
                }, 3000);
            }, 2000);
        } else {
            // If loading tasks not found, just generate the plan directly
            setTimeout(() => {
                generatePlanContent();
            }, 2000);
        }
    }
    
    /**
     * Actual plan content generation logic
     */
    function generatePlanContent() {
        // Prepare data for GPT
        const planRequestData = {
            user: {
                profile: userProfile,
                skills: userProfile.skills || [],
                experience: userProfile.experience || [],
                education: userProfile.education || [],
                ratings: userRatings
            },
            goals: {
                shortTerm: shortTermGoalInput.value,
                longTerm: longTermGoalInput.value,
                dreamRole: dreamRoleInput.value,
                dreamCompany: dreamCompanyInput.value
            },
            challenges: careerChallengesInput.value,
            preferences: workPreferencesInput.value
        };
        
        // Call GPT API
        callGPTForCareerPlan(planRequestData)
            .then(planData => {
                careerPlanData = planData;
                
                // Save the plan to local storage or file system
                saveCareerPlan(planData);
                
                // Render the career plan
                renderCareerPlan(planData);
                
                // Hide loading and show plan with animation
                planLoading.style.display = 'none';
                careerPlanContainer.style.display = 'block';
                careerPlanContainer.classList.add('plan-entrance');
                setTimeout(() => {
                    careerPlanContainer.classList.remove('plan-entrance');
                }, 500);
            })
            .catch(error => {
                console.error('Error generating career plan:', error);
                planLoading.style.display = 'none';
                planEmptyState.style.display = 'flex';
                showErrorMessage('Failed to generate your career plan. Please try again later.');
            });
    }
    
    /**
     * Validate the plan form
     * @returns {boolean} - Whether the form is valid
     */
    function validatePlanForm() {
        // Basic validation
        if (!dreamRoleInput.value.trim()) {
            showErrorMessage('Please enter your dream role');
            dreamRoleInput.focus();
            return false;
        }
        
        return true;
    }
    
    /**
     * Call GPT API to generate career plan
     * @param {Object} requestData - Data for career plan generation
     * @returns {Promise<Object>} - Career plan data
     */
    function callGPTForCareerPlan(requestData) {
        // For demo purposes, we'll use a static API key from the resume_editor.py
        // In production, this should be securely handled server-side
        const apiKey = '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';
        
        return new Promise((resolve, reject) => {
            // First attempt to use the OpenAI client if available
            if (typeof openai !== 'undefined') {
                try {
                    const client = new openai.OpenAI({ apiKey });
                    
                    client.chat.completions.create({
                        model: "gpt-4o",
                        messages: [
                            {
                                role: "system", 
                                content: "You are a career planning expert specializing in creating personalized career development plans. Generate a detailed career development plan in JSON format."
                            },
                            {
                                role: "user", 
                                content: JSON.stringify(requestData)
                            }
                        ],
                        response_format: { type: "json_object" }
                    })
                    .then(response => {
                        try {
                            const planData = JSON.parse(response.choices[0].message.content);
                            resolve(planData);
                        } catch (err) {
                            console.error('Error parsing GPT response:', err);
                            // Fall back to mock data
                            resolve(generateMockCareerPlan(requestData));
                        }
                    })
                    .catch(error => {
                        console.error('Error calling OpenAI API:', error);
                        // Fall back to mock data
                        resolve(generateMockCareerPlan(requestData));
                    });
                } catch (error) {
                    console.error('Error initializing OpenAI client:', error);
                    // Fall back to mock data
                    resolve(generateMockCareerPlan(requestData));
                }
            } else {
                // Fall back to fetch API
                fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: "gpt-4o",
                        messages: [
                            {
                                role: "system", 
                                content: "You are a career planning expert specializing in creating personalized career development plans. Generate a detailed career development plan in JSON format."
                            },
                            {
                                role: "user", 
                                content: JSON.stringify(requestData)
                            }
                        ],
                        response_format: { type: "json_object" }
                    })
                })
                .then(response => {
                    if (!response.ok) {
                        throw new Error(`OpenAI API responded with status: ${response.status}`);
                    }
                    return response.json();
                })
                .then(data => {
                    try {
                        const planData = JSON.parse(data.choices[0].message.content);
                        resolve(planData);
                    } catch (err) {
                        console.error('Error parsing GPT response:', err);
                        // Fall back to mock data
                        resolve(generateMockCareerPlan(requestData));
                    }
                })
                .catch(error => {
                    console.error('Error calling OpenAI API via fetch:', error);
                    // Fall back to mock data
                    resolve(generateMockCareerPlan(requestData));
                });
            }
        });
    }
    
    /**
     * Generate mock career plan data for testing or fallback
     * @param {Object} requestData - Original request data
     */
    function generateMockCareerPlan(requestData) {
        const dreamRole = requestData.goals.dreamRole || 'Software Developer';
        
        return {
            title: `Your ${dreamRole} Career Adventure`,
            summary: `Based on your skills and goals, we've crafted a personalized plan to guide your career journey toward becoming a ${dreamRole}.`,
            shortTermGoals: [
                {
                    title: "Master modern JavaScript frameworks",
                    description: "Focus on React and expand to Next.js to increase your frontend expertise.",
                    timeframe: "3 months"
                },
                {
                    title: "Contribute to open source projects",
                    description: "Find 2-3 projects aligned with your interests and make meaningful contributions.",
                    timeframe: "4 months"
                },
                {
                    title: "Develop a portfolio project",
                    description: "Create a full-stack application showcasing your skills and problem-solving abilities.",
                    timeframe: "6 months"
                }
            ],
            midTermGoals: [
                {
                    title: "Obtain relevant certifications",
                    description: "Pursue certifications that will enhance your credibility in your field.",
                    timeframe: "8 months"
                },
                {
                    title: "Build your professional network",
                    description: "Attend industry meetups and connect with professionals in your target companies.",
                    timeframe: "6-12 months"
                }
            ],
            longTermGoals: [
                {
                    title: `Secure a ${dreamRole} role`,
                    description: `Land a position that aligns with your skills and interests in the ${dreamRole} field.`,
                    timeframe: "1-2 years"
                },
                {
                    title: "Develop leadership skills",
                    description: "Take on projects that allow you to lead teams and mentor junior developers.",
                    timeframe: "2-3 years"
                }
            ],
            skillsGap: {
                currentSkills: ["JavaScript", "React", "HTML/CSS", "Node.js"],
                recommendedSkills: ["Next.js", "TypeScript", "GraphQL", "AWS/Cloud services"],
                recommendations: [
                    "Focus on TypeScript as it's becoming an industry standard",
                    "Learn cloud deployment with AWS or similar platforms",
                    "Expand your database knowledge beyond basics"
                ]
            },
            actionItems: [
                {
                    title: "Complete a Next.js course",
                    description: "Enroll in a comprehensive Next.js course to build on your React knowledge.",
                    priority: "high",
                    deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    title: "Update your GitHub profile",
                    description: "Refresh your GitHub profile with new projects and optimize your README files.",
                    priority: "medium",
                    deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
                },
                {
                    title: "Attend a local tech meetup",
                    description: "Find and attend a local meetup related to your technology interests.",
                    priority: "medium",
                    deadline: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString()
                }
            ],
            resources: [
                {
                    title: "Next.js Documentation",
                    description: "Official documentation and tutorials for learning Next.js",
                    type: "Documentation",
                    url: "https://nextjs.org/docs"
                },
                {
                    title: "TypeScript Handbook",
                    description: "Comprehensive guide to TypeScript features",
                    type: "Documentation",
                    url: "https://www.typescriptlang.org/docs/"
                },
                {
                    title: "Frontend Masters",
                    description: "In-depth courses on modern web development",
                    type: "Course Platform",
                    url: "https://frontendmasters.com/"
                }
            ],
            careerPath: {
                currentPosition: "Junior Developer",
                targetPosition: dreamRole,
                milestones: [
                    {
                        title: "Mid-level Developer",
                        timeframe: "1-2 years",
                        description: "Build expertise in your tech stack and take on more complex projects"
                    },
                    {
                        title: "Senior Developer",
                        timeframe: "3-5 years",
                        description: "Lead technical decisions and mentor junior team members"
                    }
                ]
            }
        };
    }
    
    /**
     * Save career plan to file system or local storage
     * @param {Object} planData - Career plan data to save
     */
    function saveCareerPlan(planData) {
        // Create downloadable JSON file
        const jsonData = JSON.stringify(planData, null, 2);
        const blob = new Blob([jsonData], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        
        // Create a downloadable link
        const a = document.createElement('a');
        a.href = url;
        a.download = 'career_plan.json';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        
        // Also save to localStorage as a backup
        try {
            localStorage.setItem('careerPlan', jsonData);
            console.log('Career plan saved to localStorage');
        } catch (error) {
            console.error('Error saving to localStorage:', error);
        }
    }
    
    /**
     * Render the career plan UI with enhanced visualizations
     * @param {Object} planData - Career plan data
     */
    function renderCareerPlan(planData) {
        if (!planData) return;
        
        // Update plan title
        const planTitle = document.getElementById('planTitle');
        if (planTitle) {
            planTitle.textContent = planData.title || 'Your Career Adventure Map';
        }
        
        // Update plan summary
        planSummaryTitle.textContent = planData.title || 'Your Career Adventure Map';
        planSummaryText.textContent = planData.summary || 'Here is your personalized career development plan.';
        
        // Render short-term goals
        renderGoalsList(shortTermGoalsList, planData.shortTermGoals || []);
        
        // Render mid-term goals
        renderGoalsList(midTermGoalsList, planData.midTermGoals || []);
        
        // Render long-term goals
        renderGoalsList(longTermGoalsList, planData.longTermGoals || []);
        
        // Render skills gap recommendations
        renderSkillsGap(planData.skillsGap || {});
        
        // Render action items
        renderActionItems(planData.actionItems || []);
        
        // Render resources
        renderResources(planData.resources || []);
        
        // Render career path map with enhanced animation
        renderCareerPathMap(planData.careerPath || {});
    }
    
    /**
     * Render a list of goals
     * @param {HTMLElement} container - Container element
     * @param {Array} goals - Goals data
     */
    function renderGoalsList(container, goals) {
        if (!container) return;
        
        container.innerHTML = '';
        
        if (goals.length === 0) {
            container.innerHTML = '<p class="empty-list-message">No goals defined yet.</p>';
            return;
        }
        
        goals.forEach(goal => {
            const li = document.createElement('li');
            li.innerHTML = `
                <div class="goal-icon">
                    <i class="fas fa-bullseye"></i>
                </div>
                <div class="goal-content">
                    <h4>${goal.title}</h4>
                    <p>${goal.description}</p>
                    <span class="goal-timeframe">${goal.timeframe}</span>
                </div>
            `;
            container.appendChild(li);
        });
    }
    
    /**
     * Render skills gap analysis
     * @param {Object} skillsGap - Skills gap data
     */
    function renderSkillsGap(skillsGap) {
        if (!skillsGapRecommendations) return;
        
        // Create skills gap recommendations
        skillsGapRecommendations.innerHTML = '';
        
        // Add current skills summary
        const currentSkillsDiv = document.createElement('div');
        currentSkillsDiv.className = 'skills-summary';
        currentSkillsDiv.innerHTML = `
            <h4>Current Skills</h4>
            <div class="skills-tags">
                ${(skillsGap.currentSkills || []).map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
            </div>
        `;
        skillsGapRecommendations.appendChild(currentSkillsDiv);
        
        // Add recommended skills summary
        const recommendedSkillsDiv = document.createElement('div');
        recommendedSkillsDiv.className = 'skills-summary';
        recommendedSkillsDiv.innerHTML = `
            <h4>Recommended Skills</h4>
            <div class="skills-tags">
                ${(skillsGap.recommendedSkills || []).map(skill => `<span class="skill-tag recommended">${skill}</span>`).join('')}
            </div>
        `;
        skillsGapRecommendations.appendChild(recommendedSkillsDiv);
        
        // Add recommendations list
        if (skillsGap.recommendations && skillsGap.recommendations.length > 0) {
            const recommendationsDiv = document.createElement('div');
            recommendationsDiv.className = 'skills-recommendations';
            recommendationsDiv.innerHTML = `
                <h4>Recommended Actions</h4>
                <ul>
                    ${skillsGap.recommendations.map(rec => `<li>${rec}</li>`).join('')}
                </ul>
            `;
            skillsGapRecommendations.appendChild(recommendationsDiv);
        }
        
        // Initialize skills gap chart
        initSkillsGapChart(skillsGap);
    }
    
    /**
     * Initialize skills gap chart
     * @param {Object} skillsGap - Skills gap data
     */
    function initSkillsGapChart(skillsGap) {
        const canvas = document.getElementById('skillsGapChart');
        if (!canvas || !window.Chart) return;
        
        // Destroy existing chart if it exists
        if (window.skillsGapChartInstance) {
            window.skillsGapChartInstance.destroy();
        }
        
        // Prepare data for chart
        const currentSkills = skillsGap.currentSkills || [];
        const recommendedSkills = skillsGap.recommendedSkills || [];
        
        // Combine all unique skills
        const allSkills = [...new Set([...currentSkills, ...recommendedSkills])];
        
        // Create datasets
        const currentData = allSkills.map(skill => currentSkills.includes(skill) ? 1 : 0);
        const recommendedData = allSkills.map(skill => recommendedSkills.includes(skill) ? 1 : 0);
        
        // Create chart
        const ctx = canvas.getContext('2d');
        window.skillsGapChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: allSkills,
                datasets: [
                    {
                        label: 'Current Skills',
                        data: currentData,
                        backgroundColor: 'rgba(92, 147, 237, 0.5)',
                        borderColor: 'rgba(92, 147, 237, 1)',
                        borderWidth: 1
                    },
                    {
                        label: 'Recommended Skills',
                        data: recommendedData,
                        backgroundColor: 'rgba(128, 210, 91, 0.5)',
                        borderColor: 'rgba(128, 210, 91, 1)',
                        borderWidth: 1
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 1,
                        ticks: {
                            callback: function(value) {
                                return value === 1 ? 'Yes' : 'No';
                            }
                        }
                    }
                }
            }
        });
    }
    
    /**
     * Render action items
     * @param {Array} actionItems - Action items data
     */
    function renderActionItems(actionItems) {
        if (!actionItemsList) return;
        
        actionItemsList.innerHTML = '';
        
        if (actionItems.length === 0) {
            actionItemsList.innerHTML = '<p class="empty-list-message">No action items defined yet.</p>';
            return;
        }
        
        actionItems.forEach(item => {
            const actionItem = document.createElement('div');
            actionItem.className = 'action-item';
            
            // Format deadline
            let deadlineStr = '';
            if (item.deadline) {
                try {
                    const deadline = new Date(item.deadline);
                    deadlineStr = deadline.toLocaleDateString();
                } catch (e) {
                    deadlineStr = item.deadline;
                }
            }
            
            actionItem.innerHTML = `
                <div class="action-checkbox">
                    <input type="checkbox" id="action-${item.title.replace(/\s+/g, '-').toLowerCase()}">
                </div>
                <div class="action-content">
                    <h4>${item.title}</h4>
                    <p>${item.description}</p>
                    <div class="action-meta">
                        <span class="action-priority ${item.priority || 'medium'}">${item.priority || 'Medium'}</span>
                        ${deadlineStr ? `<span class="action-deadline">Due: ${deadlineStr}</span>` : ''}
                    </div>
                </div>
            `;
            actionItemsList.appendChild(actionItem);
        });
    }
    
    /**
     * Render resources
     * @param {Array} resources - Resources data
     */
    function renderResources(resources) {
        if (!resourcesList) return;
        
        resourcesList.innerHTML = '';
        
        if (resources.length === 0) {
            resourcesList.innerHTML = '<p class="empty-list-message">No resources available yet.</p>';
            return;
        }
        
        resources.forEach(resource => {
            const resourceCard = document.createElement('div');
            resourceCard.className = 'resource-card';
            resourceCard.innerHTML = `
                <span class="resource-type">${resource.type || 'Link'}</span>
                <h4 class="resource-title">${resource.title}</h4>
                <p class="resource-desc">${resource.description}</p>
                <a href="${resource.url}" target="_blank" class="resource-link">
                    <i class="fas fa-external-link-alt"></i> Visit Resource
                </a>
            `;
            resourcesList.appendChild(resourceCard);
        });
    }
    
    /**
     * Render career path map visualization with enhanced animations
     * @param {Object} careerPath - Career path data
     */
    function renderCareerPathMap(careerPath) {
        const careerPathMap = document.getElementById('careerPathMap');
        if (!careerPathMap) return;
        
        // Current position
        const currentPosition = careerPath.currentPosition || 'Current';
        const targetPosition = careerPath.targetPosition || 'Goal';
        
        // Get the milestones
        const milestones = careerPath.milestones || [];
        
        // Set position coordinates
        const startX = 50;
        const startY = 250;
        const endX = 750;
        const endY = 100;
        
        // Create milestone points
        let milestoneElements = '';
        
        if (milestones.length > 0) {
            const stepX = (endX - startX) / (milestones.length + 1);
            
            milestones.forEach((milestone, index) => {
                const x = startX + stepX * (index + 1);
                const y = startY - (startY - endY) * ((index + 1) / (milestones.length + 1));
                
                milestoneElements += `
                    <circle cx="${x}" cy="${y}" r="8" fill="#5C93ED">
                        <animate attributeName="r" values="8; 10; 8" dur="3s" repeatCount="indefinite" begin="${index * 0.5}s"/>
                        <animate attributeName="opacity" values="1; 0.8; 1" dur="3s" repeatCount="indefinite" begin="${index * 0.5}s"/>
                    </circle>
                    <text x="${x}" y="${y - 15}" font-family="Inter, sans-serif" font-size="12" text-anchor="middle">${milestone.title}</text>
                `;
            });
            
            // Add goal point with pulsing animation
            milestoneElements += `
                <circle cx="${endX}" cy="${endY}" r="10" fill="#80D25B">
                    <animate attributeName="r" values="10; 12; 10" dur="3s" repeatCount="indefinite"/>
                    <animate attributeName="opacity" values="1; 0.8; 1" dur="3s" repeatCount="indefinite"/>
                </circle>
                <text x="${endX}" y="${endY - 20}" font-family="Inter, sans-serif" font-size="14" font-weight="bold" text-anchor="middle">${targetPosition}</text>
            `;
        }
        
        // Update the path and milestones
        const pathElement = careerPathMap.querySelector('path[stroke="url(#mapGradient)"]');
        if (pathElement) {
            pathElement.insertAdjacentHTML('afterend', milestoneElements);
            
            // Add path animation
            pathElement.innerHTML = `
                <animate attributeName="stroke-dasharray" from="${pathElement.getTotalLength()}" to="0" dur="0.5s" fill="freeze"/>
                <animate attributeName="stroke-dashoffset" from="${pathElement.getTotalLength()}" to="0" dur="1.5s" fill="freeze"/>
            `;
        }
        
        // Update the currentPositionMarker position
        const currentMarker = document.getElementById('currentPositionMarker');
        if (currentMarker) {
            currentMarker.innerHTML = `
                <circle cx="${startX}" cy="${startY}" r="10" fill="#FFF5DD" stroke="#FFB84D" stroke-width="2"/>
                <circle cx="${startX - 5}" cy="${startY - 3}" r="2" fill="#333"/>
                <circle cx="${startX + 5}" cy="${startY - 3}" r="2" fill="#333"/>
                <path d="M${startX - 3},${startY + 3} Q${startX},${startY + 7} ${startX + 3},${startY + 3}" stroke="#333" stroke-width="1.5" fill="none"/>
                <text x="${startX}" y="${startY + 25}" font-family="Inter, sans-serif" font-size="12" text-anchor="middle">${currentPosition}</text>
            `;
        }
    }
    
    /**
     * Save career plan as PDF
     */
    function savePlanAsPDF() {
        // Show a message that this would download a PDF in a real implementation
        const toast = document.createElement('div');
        toast.className = 'toast info-toast';
        toast.textContent = 'PDF download would be implemented in production version';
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
    
    /**
     * Share career plan
     */
    function sharePlan() {
        // Show a message that this would share the plan in a real implementation
        const toast = document.createElement('div');
        toast.className = 'toast info-toast';
        toast.textContent = 'Sharing functionality would be implemented in production version';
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
    
    /**
     * Add career plan action items to todos
     */
    function addPlanToTodos() {
        if (!careerPlanData || !careerPlanData.actionItems) {
            showErrorMessage('No action items to add to todos');
            return;
        }
        
        // Create new todos from action items
        const newTodos = careerPlanData.actionItems.map(item => {
            // Generate a unique ID
            const id = 'todo' + Date.now() + Math.floor(Math.random() * 1000);
            
            return {
                id,
                title: item.title,
                deadline: item.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                completed: false,
                priority: item.priority || 'medium',
                category: 'career',
                icon: 'graduation-cap',
                description: item.description
            };
        });
        
        // Get existing todos
        if (!userTodos) {
            userTodos = { userId: 'user1', todos: [] };
        }
        
        // Add new todos
        userTodos.todos = [...userTodos.todos, ...newTodos];
        userTodos.lastUpdated = new Date().toISOString();
        
        // Save updated todos
        const jsonData = JSON.stringify(userTodos, null, 2);
        const blob = new Blob([jsonData], {type: 'application/json'});
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'todos.json';
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        
        // Show success message
        const toast = document.createElement('div');
        toast.className = 'toast success-toast';
        toast.textContent = `${newTodos.length} action items added to your todos`;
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
        
        // Refresh todos display if needed
        if (typeof fetchTodos === 'function') {
            fetchTodos();
        }
    }
    
    /**
     * Show error message to user
     * @param {string} message - Error message
     */
    function showErrorMessage(message) {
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
    
    /**
     * Show success message to user
     * @param {string} message - Success message
     */
    function showSuccessMessage(message) {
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

    // Add CSS classes for animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes formEntrance {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes planEntrance {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        .form-entrance {
            animation: formEntrance 0.5s ease-out forwards;
        }
        
        .plan-entrance {
            animation: planEntrance 0.5s ease-out forwards;
        }
    `;
    document.head.appendChild(style);
}); 