// Main JavaScript for JobHatch

document.addEventListener('DOMContentLoaded', function() {
    // Preload images
    preloadImages();
    
    // Initialize testimonial slider
    initTestimonialSlider();
    
    // --- Onboarding Modal Logic ---
    const onboardingModal = document.getElementById('onboardingModal');
    const closeOnboardingModal = document.getElementById('closeOnboardingModal');
    
    // Only initialize onboarding logic if the modal exists
    if (onboardingModal) {
        const onboardingSteps = [
            document.getElementById('onboardingStep1'),
            document.getElementById('onboardingStep2'),
            document.getElementById('onboardingStep3'),
            document.getElementById('onboardingStep4'),
            document.getElementById('onboardingComplete')
        ].filter(Boolean); // Filter out any null elements
        
        let onboardingState = {
            role: null,
            status: null,
            clarity: null,
            urgency: null,
            resume: null
        };

        // Show modal on Get Started click
        const getStartedBtn = document.getElementById('getStartedBtn');
        if (getStartedBtn) {
            getStartedBtn.addEventListener('click', function(e) {
                e.preventDefault();
                onboardingModal.style.display = 'block';
                document.body.style.overflow = 'hidden';
                showOnboardingStep(0);
            });
        }
        
        // Close modal
        if (closeOnboardingModal) {
            closeOnboardingModal.addEventListener('click', function() {
                onboardingModal.style.display = 'none';
                document.body.style.overflow = '';
            });
        }
        
        // Helper to show step
        function showOnboardingStep(idx) {
            if (onboardingSteps.length > 0) {
                onboardingSteps.forEach((step, i) => {
                    if (step) {
                        step.style.display = (i === idx) ? 'block' : 'none';
                    }
                });
            }
        }
        
        // Step 1: Role Identification
        if (onboardingSteps[0]) {
            onboardingSteps[0].querySelectorAll('.onboarding-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    onboardingState.role = this.getAttribute('data-role');
                    if (onboardingState.role === 'mentor') {
                        // Mentor only: 跳到完成页或mentor onboarding
                        showOnboardingStep(4);
                    } else {
                        // mentee 或 both: 进入Step2
                        showOnboardingStep(1);
                    }
                });
            });
        }
        
        // Step 2: Job Search Status
        if (onboardingSteps[1]) {
            onboardingSteps[1].querySelectorAll('.onboarding-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    onboardingState.status = this.getAttribute('data-status');
                    if (onboardingState.status === 'notnow') {
                        // 不是现在找工作，跳到完成页或社交/mentor功能
                        showOnboardingStep(4);
                    } else {
                        showOnboardingStep(2);
                    }
                });
            });
        }
        
        // Step 3: Career Clarity
        const resumeUploadSection = document.getElementById('resumeUploadSection');
        const resumeUploadInput = document.getElementById('resumeUploadInput');
        const resumeUploadBtn = document.getElementById('resumeUploadBtn');
        
        if (onboardingSteps[2]) {
            onboardingSteps[2].querySelectorAll('.onboarding-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    onboardingState.clarity = this.getAttribute('data-clarity');
                    if (onboardingState.clarity === 'notSure' && resumeUploadSection) {
                        // 展示上传简历区域
                        resumeUploadSection.style.display = 'block';
                    } else {
                        // 明确目标，进入Step4
                        if (resumeUploadSection) {
                            resumeUploadSection.style.display = 'none';
                        }
                        showOnboardingStep(3);
                    }
                });
            });
        }
        
        // Resume upload
        if (resumeUploadBtn && resumeUploadInput) {
            resumeUploadBtn.addEventListener('click', function() {
                resumeUploadInput.click();
            });
        }
        
        if (resumeUploadInput) {
            resumeUploadInput.addEventListener('change', function() {
                if (resumeUploadInput.files.length > 0) {
                    onboardingState.resume = resumeUploadInput.files[0];
                    // 上传后进入AI Career Coach Agent（这里直接进入完成页）
                    showOnboardingStep(4);
                }
            });
        }
        
        // 没有简历按钮
        const noResumeBtn = document.getElementById('noResumeBtn');
        if (noResumeBtn) {
            noResumeBtn.addEventListener('click', function() {
                // 跳转到AI Agent（此处可替换为实际跳转逻辑）
                // 例如 window.open('your-ai-agent-url', '_blank');
                alert('将跳转到AI Agent，帮助你定制求职方向和简历！');
                showOnboardingStep(4);
            });
        }
        
        // Step 4: Urgency & Planning
        if (onboardingSteps[3]) {
            onboardingSteps[3].querySelectorAll('.onboarding-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    onboardingState.urgency = this.getAttribute('data-urgency');
                    // 进入AI Job Planner Agent（这里直接进入完成页）
                    showOnboardingStep(4);
                });
            });
        }
        
        // Finish
        const onboardingFinishBtn = document.getElementById('onboardingFinishBtn');
        if (onboardingFinishBtn) {
            onboardingFinishBtn.addEventListener('click', function() {
                onboardingModal.style.display = 'none';
                document.body.style.overflow = '';
                // 可在此处根据onboardingState做后续跳转或处理
                // console.log(onboardingState);
            });
        }
    }

    // Get all tab links
    const tabLinks = document.querySelectorAll('.tab-link');
    
    // Add click event listener to each tab link
    tabLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get the target tab ID
            const targetTabId = this.getAttribute('data-tab');
            
            // Deactivate all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Remove active class from all tab links
            tabLinks.forEach(tabLink => {
                tabLink.classList.remove('active');
            });
            
            // Activate the clicked tab and tab link
            const targetTab = document.getElementById(targetTabId);
            if (targetTab) {
                targetTab.classList.add('active');
                this.classList.add('active');
                
                // Update URL hash for direct linking
                window.location.hash = targetTabId;
            }
        });
    });
    
    // Check for hash in URL and activate corresponding tab
    if (window.location.hash) {
        const hash = window.location.hash.substring(1);
        const hashLink = document.querySelector(`.tab-link[data-tab="${hash}"]`);
        
        if (hashLink) {
            hashLink.click();
        }
    }
});

// Preload all important images to ensure they display properly
function preloadImages() {
    const imagesToPreload = [
        'src/assets/images/jobhatch-logo.svg',
        'src/assets/images/chick.svg',
        'src/assets/images/egg.svg',
        'src/assets/images/ai-icon.svg',
        'src/assets/images/mission-icon.svg',
        'src/assets/images/buddy-icon.svg',
        'src/assets/images/goals-icon.svg',
        'src/assets/images/missions-icon.svg',
        'src/assets/images/buddies-icon.svg',
        'src/assets/images/pet-icon.svg',
        'src/assets/images/success-icon.svg',
        'src/assets/images/avatar-1.svg',
        'src/assets/images/avatar-2.svg',
        'src/assets/images/avatar-3.svg',
        'src/assets/images/avatar-4.svg',
        'src/assets/images/google-icon.svg',
        'src/assets/images/favicon.svg',
        'src/assets/images/Chicken.jpg'
    ];
    
    imagesToPreload.forEach(src => {
        const img = new Image();
        img.src = src;
    });
}

// Testimonial Slider
function initTestimonialSlider() {
    const dots = document.querySelectorAll('.slider-dot');
    const testimonials = document.querySelectorAll('.testimonial-card');
    
    if (!dots.length || !testimonials.length) return;
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            // Remove active class from all testimonials and dots
            testimonials.forEach(testimonial => testimonial.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            // Add active class to current testimonial and dot
            if (testimonials[index]) {
                testimonials[index].classList.add('active');
            }
            dot.classList.add('active');
        });
    });
    
    // Auto-rotate testimonials every 5 seconds
    let currentIndex = 0;
    
    function rotateTestimonials() {
        currentIndex = (currentIndex + 1) % dots.length;
        dots[currentIndex].click();
    }
    
    // Start auto-rotation
    let interval = setInterval(rotateTestimonials, 5000);
    
    // Pause auto-rotation when user interacts with testimonials
    const testimonialSlider = document.querySelector('.testimonial-slider');
    if (testimonialSlider) {
        testimonialSlider.addEventListener('mouseenter', () => {
            clearInterval(interval);
        });
        
        testimonialSlider.addEventListener('mouseleave', () => {
            clearInterval(interval);
            interval = setInterval(rotateTestimonials, 5000);
        });
    }
}

// Helper function to animate elements when they come into view
function animateOnScroll() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    
    if (!elements.length) return;
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1
    });
    
    elements.forEach(element => {
        observer.observe(element);
    });
}

// Initialize animations
document.addEventListener('DOMContentLoaded', () => {
    animateOnScroll();
    
    // Handle About page Get Started button
    const aboutGetStartedBtn = document.getElementById('aboutGetStarted');
    if (aboutGetStartedBtn) {
        aboutGetStartedBtn.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'index.html#getStartedBtn';
        });
    }
});

// Handle floating elements animation on scroll
window.addEventListener('scroll', function() {
    const scrollPosition = window.scrollY;
    
    // Parallax effect for hero section
    const heroImage = document.querySelector('.hero-image');
    if (heroImage) {
        heroImage.style.transform = `translateY(${scrollPosition * 0.05}px)`;
    }
    
    // Adjust floating bubble animations based on scroll
    const bubbles = document.querySelectorAll('.feature-bubble');
    bubbles.forEach((bubble, index) => {
        const speed = 0.03 + (index * 0.01);
        const yOffset = Math.sin(scrollPosition * speed) * 10;
        bubble.style.transform = `translateY(${yOffset}px)`;
    });
}); 