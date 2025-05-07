// Main JavaScript for JobHatch

document.addEventListener('DOMContentLoaded', function() {
    // Preload images
    preloadImages();
    
    // Initialize testimonial slider
    initTestimonialSlider();
    
    // Handle Get Started button
    document.getElementById('getStartedBtn').addEventListener('click', function(e) {
        e.preventDefault();
        document.getElementById('onboardingContainer').style.display = 'block';
        document.body.style.overflow = 'hidden';
    });
    
    // Handle Try Now button
    const tryNowBtn = document.querySelector('.cta-button .btn');
    if (tryNowBtn) {
        tryNowBtn.addEventListener('click', function(e) {
            e.preventDefault();
            document.getElementById('onboardingContainer').style.display = 'block';
            document.body.style.overflow = 'hidden';
        });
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
            document.getElementById(targetTabId).classList.add('active');
            this.classList.add('active');
            
            // Update URL hash for direct linking
            window.location.hash = targetTabId;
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
    const interval = setInterval(rotateTestimonials, 5000);
    
    // Pause auto-rotation when user interacts with testimonials
    const testimonialSlider = document.querySelector('.testimonial-slider');
    if (testimonialSlider) {
        testimonialSlider.addEventListener('mouseenter', () => {
            clearInterval(interval);
        });
        
        testimonialSlider.addEventListener('mouseleave', () => {
            clearInterval(interval);
            setInterval(rotateTestimonials, 5000);
        });
    }
}

// Helper function to animate elements when they come into view
function animateOnScroll() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    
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