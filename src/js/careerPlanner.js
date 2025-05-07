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
    
    // Career Planner Functionality
    const pathSvg = document.getElementById('careerPath');
    const currentPositionMarker = document.getElementById('currentPositionMarker');
    const milestone1 = document.getElementById('milestone1Details');
    const milestone2 = document.getElementById('milestone2Details');
    const milestone3 = document.getElementById('milestone3Details');
    
    // Sample career path data - would come from an API in production
    const careerPathData = {
        currentPosition: {
            title: "Junior Software Developer",
            description: "You're at the beginning of your software development journey with foundational skills.",
            skills: ["JavaScript", "HTML/CSS", "Basic React", "Problem Solving"]
        },
        milestones: [
            {
                title: "Mid-Level Developer",
                position: { x: 300, y: 230 },
                timeframe: "1-2 years",
                description: "Gain more advanced front-end skills and expand your back-end knowledge.",
                keySkills: ["Advanced React", "Node.js", "Database Design", "Testing"],
                recommendations: [
                    "Complete at least 3 full-stack projects",
                    "Contribute to open source",
                    "Learn a testing framework like Jest"
                ]
            },
            {
                title: "Senior Developer",
                position: { x: 500, y: 180 },
                timeframe: "3-4 years",
                description: "Develop architectural expertise and leadership skills.",
                keySkills: ["System Architecture", "Team Leadership", "Performance Optimization", "CI/CD"],
                recommendations: [
                    "Lead a medium-sized project",
                    "Mentor junior developers",
                    "Become proficient in cloud services"
                ]
            },
            {
                title: "Lead Engineer",
                position: { x: 700, y: 120 },
                timeframe: "5+ years",
                description: "Guide technical direction and mentor other developers.",
                keySkills: ["Technical Leadership", "Project Management", "System Design", "Strategic Planning"],
                recommendations: [
                    "Define technical roadmaps",
                    "Evaluate emerging technologies",
                    "Drive architectural decisions"
                ]
            }
        ],
        goal: {
            title: "Software Engineering Manager",
            description: "Leading teams to deliver high-quality software solutions."
        }
    };
    
    // Animation helpers
    function animateValue(element, start, end, duration) {
        const range = end - start;
        const startTime = performance.now();
        
        function updateValue(currentTime) {
            const elapsedTime = currentTime - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            const currentValue = Math.floor(start + (range * progress));
            element.textContent = currentValue;
            
            if (progress < 1) {
                requestAnimationFrame(updateValue);
            }
        }
        
        requestAnimationFrame(updateValue);
    }
    
    // Position the egg character along the SVG path
    function positionMarkerAlongPath(pathElement, marker, position) {
        // Position is 0-1 (0 = start, 1 = end)
        const pathLength = pathElement.getTotalLength();
        const point = pathElement.getPointAtLength(pathLength * position);
        
        // Position the marker at this point
        marker.setAttribute('transform', `translate(${point.x - 50}, ${point.y - 250})`);
        
        // Optional: Calculate angle for rotation
        const pointBefore = pathElement.getPointAtLength(Math.max(0, pathLength * position - 10));
        const pointAfter = pathElement.getPointAtLength(Math.min(pathLength, pathLength * position + 10));
        const angle = Math.atan2(pointAfter.y - pointBefore.y, pointAfter.x - pointBefore.x) * 180 / Math.PI;
        
        // Apply rotation to make character face direction of travel
        const eggFace = marker.querySelector('#eggFace');
        if (eggFace) {
            if (angle > 0) {
                eggFace.style.transform = 'scaleX(-1)';
            } else {
                eggFace.style.transform = 'scaleX(1)';
            }
        }
    }
    
    // Add milestones to SVG
    function addMilestones() {
        const milestoneGroup = pathSvg.querySelector('g:nth-child(11)');
        
        careerPathData.milestones.forEach((milestone, index) => {
            // Create milestone marker
            const milestoneCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            milestoneCircle.setAttribute("cx", milestone.position.x);
            milestoneCircle.setAttribute("cy", milestone.position.y);
            milestoneCircle.setAttribute("r", "8");
            milestoneCircle.setAttribute("fill", "#5C93ED");
            
            // Add pulse animation
            const animate = document.createElementNS("http://www.w3.org/2000/svg", "animate");
            animate.setAttribute("attributeName", "r");
            animate.setAttribute("values", "7;9;7");
            animate.setAttribute("dur", "3s");
            animate.setAttribute("repeatCount", "indefinite");
            animate.setAttribute("begin", `${index}s`);
            milestoneCircle.appendChild(animate);
            
            // Create milestone text
            const milestoneText = document.createElementNS("http://www.w3.org/2000/svg", "text");
            milestoneText.setAttribute("x", milestone.position.x);
            milestoneText.setAttribute("y", milestone.position.y + 25);
            milestoneText.setAttribute("font-family", "Inter, sans-serif");
            milestoneText.setAttribute("font-size", "12");
            milestoneText.setAttribute("text-anchor", "middle");
            milestoneText.setAttribute("fill", "#334155");
            milestoneText.textContent = milestone.title;
            
            // Add to SVG
            milestoneGroup.appendChild(milestoneCircle);
            milestoneGroup.appendChild(milestoneText);
        });
    }
    
    // Generate career plan
    function generateCareerPlan() {
        // Show loading state
        planLoading.style.display = 'flex';
        planContent.style.display = 'none';
        
        // Simulate API call with setTimeout
        setTimeout(() => {
            // Hide loading, show content
            planLoading.style.display = 'none';
            planContent.style.display = 'block';
            
            // Update summary
            planSummaryTitle.textContent = `From ${careerPathData.currentPosition.title} to ${careerPathData.goal.title}`;
            planSummaryText.textContent = `Based on your skills and interests, we've mapped your journey from ${careerPathData.currentPosition.title} to ${careerPathData.goal.title} with key milestones along the way.`;
            
            // Add milestones to path
            addMilestones();
            
            // Add current position marker to start of path
            const pathElement = pathSvg.querySelector('path:nth-child(11)');
            positionMarkerAlongPath(pathElement, currentPositionMarker, 0);
            
            // Animate progress metrics
            animateValue(document.getElementById('timeEstimate'), 0, 5, 1500);
            animateValue(document.getElementById('skillsGap'), 0, 12, 1500);
            
            // Start the character movement animation
            animateCharacterAlongPath();
            
            // Populate milestone details
            populateMilestoneDetails();
            
            // Add character reaction to hover
            setupCharacterReactions();
            
        }, 2000); // 2 second loading time
    }
    
    // Animate character along the path
    function animateCharacterAlongPath() {
        const pathElement = pathSvg.querySelector('path:nth-child(11)');
        let position = 0;
        
        function animate() {
            // Move character
            positionMarkerAlongPath(pathElement, currentPositionMarker, position);
            
            // Increment position (loop for demo purposes)
            position += 0.001;
            if (position > 1) position = 0;
            
            // Continue animation
            requestAnimationFrame(animate);
        }
        
        animate();
    }
    
    // Populate milestone details
    function populateMilestoneDetails() {
        const milestones = careerPathData.milestones;
        
        // Milestone 1
        milestone1.querySelector('h4').textContent = milestones[0].title;
        milestone1.querySelector('.milestone-timeframe').textContent = milestones[0].timeframe;
        milestone1.querySelector('p').textContent = milestones[0].description;
        populateList(milestone1.querySelector('.milestone-skills'), milestones[0].keySkills);
        populateList(milestone1.querySelector('.milestone-actions'), milestones[0].recommendations);
        
        // Milestone 2
        milestone2.querySelector('h4').textContent = milestones[1].title;
        milestone2.querySelector('.milestone-timeframe').textContent = milestones[1].timeframe;
        milestone2.querySelector('p').textContent = milestones[1].description;
        populateList(milestone2.querySelector('.milestone-skills'), milestones[1].keySkills);
        populateList(milestone2.querySelector('.milestone-actions'), milestones[1].recommendations);
        
        // Milestone 3
        milestone3.querySelector('h4').textContent = milestones[2].title;
        milestone3.querySelector('.milestone-timeframe').textContent = milestones[2].timeframe;
        milestone3.querySelector('p').textContent = milestones[2].description;
        populateList(milestone3.querySelector('.milestone-skills'), milestones[2].keySkills);
        populateList(milestone3.querySelector('.milestone-actions'), milestones[2].recommendations);
    }
    
    // Helper to populate a list
    function populateList(listElement, items) {
        listElement.innerHTML = '';
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            listElement.appendChild(li);
        });
    }
    
    // Setup character reactions on milestone hover
    function setupCharacterReactions() {
        const milestoneCards = document.querySelectorAll('.milestone-card');
        const eggFace = currentPositionMarker.querySelector('#eggFace');
        
        milestoneCards.forEach((card, index) => {
            card.addEventListener('mouseenter', () => {
                // Move character to this milestone's position
                const pathElement = pathSvg.querySelector('path:nth-child(11)');
                const position = (index + 1) * 0.25; // Position along path (0.25, 0.5, 0.75)
                positionMarkerAlongPath(pathElement, currentPositionMarker, position);
                
                // Change expression based on milestone
                const mouth = eggFace.querySelector('ellipse:nth-child(3)');
                if (mouth) {
                    switch(index) {
                        case 0: // Excited
                            mouth.setAttribute('ry', '2');
                            mouth.setAttribute('rx', '3');
                            break;
                        case 1: // Big smile
                            mouth.setAttribute('ry', '3');
                            mouth.setAttribute('rx', '4');
                            break;
                        case 2: // Amazed
                            mouth.setAttribute('ry', '4');
                            mouth.setAttribute('rx', '3');
                            break;
                    }
                }
            });
            
            card.addEventListener('mouseleave', () => {
                // Reset mouth to default
                const mouth = eggFace.querySelector('ellipse:nth-child(3)');
                if (mouth) {
                    mouth.setAttribute('ry', '2');
                    mouth.setAttribute('rx', '3');
                }
            });
        });
    }
    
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
     * Show the career plan form
     */
    function showPlanForm() {
        planEmptyState.style.display = 'none';
        careerPlanContainer.style.display = 'none';
        planGeneratorForm.style.display = 'block';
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
     * Render the career plan UI
     * @param {Object} planData - Career plan data
     */
    function renderCareerPlan(planData) {
        if (!planData) return;
        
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
        
        // Render career path map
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
     * Render career path map visualization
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
        
        // Set position coordinates (this would be better done with D3.js for a real application)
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
                    <circle cx="${x}" cy="${y}" r="8" fill="#5C93ED"/>
                    <text x="${x}" y="${y - 15}" font-family="Inter, sans-serif" font-size="12" text-anchor="middle">${milestone.title}</text>
                `;
            });
        }
        
        // Update the currentPositionMarker position
        const currentMarker = document.getElementById('currentPositionMarker');
        if (currentMarker) {
            currentMarker.innerHTML = `
                <circle cx="${startX}" cy="${startY}" r="10" fill="#FFF5DD" stroke="#FFB84D" stroke-width="2"/>
                <circle cx="${startX - 5}" cy="${startY - 3}" r="2" fill="#333"/>
                <circle cx="${startX + 5}" cy="${startY - 3}" r="2" fill="#333"/>
                <path d="M${startX - 3},${startY + 3} Q${startX},${startY + 7} ${startX + 3},${startY + 3}" stroke="#333" stroke-width="1.5" fill="none"/>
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
}); 