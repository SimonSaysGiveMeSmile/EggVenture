'use client';

import React, { useState } from 'react';
import Image from 'next/image';

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState<number | null>(null);
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const [slideOffset, setSlideOffset] = useState(0);

  const steps = [
    {
      id: 1,
      title: "Design Personal Career Plan",
      titleColored: [
        { text: "Design", color: "text-blue" },
        { text: " " },
        { text: "Personal", color: "text-orange" },
        { text: " " },
        { text: "Career", color: "text-blue" },
        { text: " " },
        { text: "Plan", color: "text-orange" }
      ],
      description:
        "Not sure where to start? Just upload your resume and let our AI hatch a custom career roadmap for you.",
      image: "/images/Design-Personal-Career-Plan.png",
      position: "left",
      top: "0px"
    },
    {
      id: 2,
      title: "Set Up Daily Goals",
      titleColored: [
        { text: "Set Up", color: "text-blue" },
        { text: " " },
        { text: "Daily Goals", color: "text-orange" }
      ],
      description:
        "Choose your intensity — chill or power mode. Our mission planner turns your career goals into fun daily quests (XP included)!",
      image: "/images/Set-Up-Daily-Goals.png",
      position: "right",
      top: "232px"
    },
    {
      id: 3,
      title: "Apply with AI & Track Jobs",
      titleColored: [
        { text: "Apply with", color: "text-blue" },
        { text: " " },
        { text: "AI & Track Jobs", color: "text-orange" }
      ],
      description:
        "Tired of copy-pasting? Our AI matches you to jobs, rewrites your resume, and applies for you. You sit back and watch the offers roll in.",
      image: "/images/Apply-with-AI-Track-Jobs.png",
      position: "left",
      top: "390px"
    },
    {
      id: 4,
      title: "Enhance Skills",
      titleColored: [
        { text: "Enhance", color: "text-blue" },
        { text: " " },
        { text: "Skills", color: "text-orange" }
      ],
      description:
        "Get ready to level up. We'll show you where your skills fall short and guide you through practice, courses, and mock interviews.",
      image: "/images/Enhance-Skills.png",
      position: "right",
      top: "551px"
    },
    {
      id: 5,
      title: "Find a buddy & Mentor",
      titleColored: [
        { text: "Find a buddy", color: "text-blue" },
        { text: " " },
        { text: "& Mentor", color: "text-orange" }
      ],
      description:
        "Don't job hunt alone! Get matched with a buddy or a real mentor to keep you motivated, supported, and on track to the finish line.",
      image: "/images/FindabuddyMentor.png",
      position: "left",
      top: "728px"
    }
  ];

  const testimonials = [
    {
      rating: 5,
      quote: "JobHatch automatically keeps track of everywhere that I am applying and just automatically does everything for me.",
      author: "Milton Zahino",
      title: "Harvard Student",
      avatar: "/images/avatar-1.svg" // placeholder
    },
    {
      rating: 5,
      quote: "A dream job-seeking product would prioritize accurate, efficient, and supportive features that make the isolating process feel less overwhelming.",
      author: "Milton Zahino",
      title: "Behavioral Science",
      avatar: "/images/avatar-2.svg" // placeholder
    },
    {
      rating: 5,
      quote: "Great idea. Job market now is terrible but there are tons of people who would invest in themselves for something like this!",
      author: "Milton Zahino",
      title: "Job Seeker",
      avatar: "/images/avatar-3.svg" // placeholder
    },
    {
      rating: 5,
      quote: "Would be great to see a job search engine with the ability to handle highly specific requests/filters. One of the most time consuming and frustrating parts of the job app process is finding applicable jobs in the first place.",
      author: "Sarah Johnson",
      title: "Tech Professional",
      avatar: "/images/avatar-4.svg" // placeholder
    },
    {
      rating: 5,
      quote: "Automatic application generation, connection with LinkedIn and other platforms to give me potential networking contacts and automatic email generation. Outreach tracker as well, and a brief pre-coffee chat to save research time.",
      author: "Alex Chen",
      title: "Career Switcher",
      avatar: "/images/avatar-5.svg" // placeholder
    }
  ];

  const handleStepClick = (stepId: number) => {
    setActiveStep(stepId);
    alert(`Step ${stepId}: ${steps[stepId - 1].title}`);
  };

  const nextTestimonialSlide = () => {
    if (isSliding) return;
    setIsSliding(true);
    
    setTimeout(() => {
      setCurrentTestimonialIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
      setIsSliding(false);
    }, 600);
  };

  const prevTestimonialSlide = () => {
    if (isSliding) return;
    setIsSliding(true);
    
    setTimeout(() => {
      setCurrentTestimonialIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
      setIsSliding(false);
    }, 600);
  };

  const getVisibleTestimonials = () => {
    const visible = [];
    // Always show 3 testimonials for stability
    for (let i = 0; i < 3; i++) {
      const index = (currentTestimonialIndex + i) % testimonials.length;
      visible.push({ ...testimonials[index], index, displayIndex: i });
    }
    return visible;
  };

  return (
    <section className="py-0" style={{ backgroundColor: '#ABE5FF' }}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">How JobHatch Works</h2>
          <p className="text-lg text-gray-600">
            A quick, fun look at what makes us tick—no long reads, we promise
          </p>
        </div>

        <div className="relative" style={{ minHeight: '950px' }}>
          {/* roadmap */}
          <div className="absolute left-1/2 top-15 transform -translate-x-1/2 z-0 pointer-events-none">
            <Image
              src="/images/Road.png"
              alt="Career Path"
              width={300}
              height={820}
              className="h-[820px] w-auto"
            />
          </div>

          {/* Steps */}
          {steps.map((step) => (
            <div
              key={step.id}
              className="absolute flex items-center w-full"
              style={{ 
                top: step.top,
                left: step.id === 4 ? '73px' : step.id === 5 ? '-36px' : '0'
              }}
            >
              {step.position === 'left' ? (
                <>
                  {/* Left image */}
                  <div className="w-[38%] flex justify-end">
                    <Image
                      src={step.image}
                      alt={step.title}
                      width={step.id === 1 ? 200 : step.id === 3 ? 180 : 200}
                      height={step.id === 1 ? 150 : step.id === 3 ? 135 : 150}
                      className="object-contain"
                      style={{
                        width: step.id === 1 ? '200px' : step.id === 3 ? '180px' : '200px',
                        height: 'auto',
                        position: 'relative',
                        bottom: step.id === 1 ? '43px' : '0px',
                        left: step.id === 1 ? '36px' : step.id === 5 ? '31px' : '0px',
                        marginRight: step.id === 3 ? '48px' : '0px'
                      }}
                    />
                  </div>

                  {/* Center button */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => handleStepClick(step.id)}
                      className="relative z-10 w-20 h-20 p-0 border-none bg-transparent cursor-pointer hover:scale-110 transition-transform duration-200"
                      style={{
                        transform: step.id === 1 ? 'translateX(-15px)' : 
                                  step.id === 3 ? 'translateX(23px)' : 
                                  step.id === 5 ? 'translateX(-5px)' : 'translateX(0px)',
                        bottom: step.id === 1 ? '20px' : '0px',
                        left: step.id === 3 ? '45px' : '0px'
                      }}
                      aria-label={step.title}
                    >
                      <Image
                        src={
                          activeStep === step.id
                            ? "/images/Button_Press.png"
                            : "/images/Button_default.png"
                        }
                        alt={`Step ${step.id}`}
                        width={80}
                        height={80}
                        className="w-full h-full hover:brightness-110 hover:drop-shadow-lg"
                      />
                    </button>
                  </div>

                  <div className="w-[38%] flex justify-start">
                    <div style={{ marginLeft: '48px', maxWidth: '260px' }}>
                      <div className="font-bold mb-2" style={{ fontSize: '1.1rem' }}>
                        {step.titleColored.map((part, idx) => (
                          <span key={idx} className={part.color || 'text-gray-900'}>
                            {part.text}
                          </span>
                        ))}
                      </div>
                      <div className="text-gray-600 leading-relaxed" style={{ fontSize: '0.98rem' }}>
                        {step.description}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="w-[38%] flex justify-end">
                    <div style={{ marginRight: '48px', maxWidth: '260px', textAlign: 'right' }}>
                      <div className="font-bold mb-2" style={{ fontSize: '1.1rem' }}>
                        {step.titleColored.map((part, idx) => (
                          <span key={idx} className={part.color || 'text-gray-900'}>
                            {part.text}
                          </span>
                        ))}
                      </div>
                      <div className="text-gray-600 leading-relaxed" style={{ fontSize: '0.98rem' }}>
                        {step.description}
                      </div>
                    </div>
                  </div>

                  {/* Center button */}
                  <div className="flex justify-center">
                    <button
                      onClick={() => handleStepClick(step.id)}
                      className="relative z-10 w-20 h-20 p-0 border-none bg-transparent cursor-pointer hover:scale-110 transition-transform duration-200"
                      style={{
                        transform: step.id === 2 ? 'translateX(25px)' : 
                                  step.id === 4 ? 'translateX(20px)' : 'translateX(0px)',
                        left: step.id === 2 ? '20px' : '0px'
                      }}
                      aria-label={step.title}
                    >
                      <Image
                        src={
                          activeStep === step.id
                            ? "/images/Button_Press.png"
                            : "/images/Button_default.png"
                        }
                        alt={`Step ${step.id}`}
                        width={80}
                        height={80}
                        className="w-full h-full hover:brightness-110 hover:drop-shadow-lg"
                      />
                    </button>
                  </div>

                  {/* Right image */}
                  <div className="w-[38%] flex justify-start">
                    <Image
                      src={step.image}
                      alt={step.title}
                      width={step.id === 4 ? 183 : 0}
                      height={step.id === 4 ? 138 : 0}
                      className="object-contain"
                      style={{
                        width: step.id === 4 ? '183px' : '0px',
                        height: 'auto',
                        marginLeft: step.id === 2 ? '48px' : '0px'
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom section transition */}
      <div className="mt-20 relative">
        {/* Trophy Image - Relocated from testimonials, positioned at bottom of How It Works */}
        <div 
          className="absolute left-1/2 z-[30]" 
          style={{ 
            zIndex: 30, 
            top: '-100px',
            animation: 'trophy-bounce 3s ease-in-out infinite'
          }}
        >
          <Image
            src="/images/Trophy.png"
            alt="Trophy"
            width={400}
            height={400}
            className="mx-auto filter drop-shadow-lg"
          />
        </div>

        <svg
          viewBox="0 0 1440 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path d="M0 0C360 150 1080 150 1440 0V150H0V0Z" fill="#1e2a5a" />
        </svg>

        {/* Full Testimonials Section */}
        <div className="relative py-20 overflow-hidden -mt-1" style={{ backgroundColor: '#1e2a5a' }}>
          {/* Trophy Image - Moved to border between backgrounds */}
          <div className="absolute -top-32 left-1/2 transform -translate-x-1/2 z-30 animate-gentle-bounce">
            
          </div>

          {/* Decorative Stars */}
          <div className="absolute top-20 left-20 animate-pulse">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M20 0L24.5 15.5L40 20L24.5 24.5L20 40L15.5 24.5L0 20L15.5 15.5L20 0Z" fill="rgba(255,255,255,0.3)"/>
            </svg>
          </div>
          <div className="absolute top-20 right-20 animate-pulse" style={{ animationDelay: '1s' }}>
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
              <path d="M20 0L24.5 15.5L40 20L24.5 24.5L20 40L15.5 24.5L0 20L15.5 15.5L20 0Z" fill="rgba(255,255,255,0.3)"/>
            </svg>
          </div>
          <div className="absolute top-40 left-80 animate-pulse" style={{ animationDelay: '2s' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 0L14.7 9.3L24 12L14.7 14.7L12 24L9.3 14.7L0 12L9.3 9.3L12 0Z" fill="rgba(255,255,255,0.2)"/>
            </svg>
          </div>
          <div className="absolute top-40 right-80 animate-pulse" style={{ animationDelay: '0.5s' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 0L14.7 9.3L24 12L14.7 14.7L12 24L9.3 14.7L0 12L9.3 9.3L12 0Z" fill="rgba(255,255,255,0.2)"/>
            </svg>
          </div>

          <div className="container mx-auto px-4 text-center">
            {/* Star Rating */}
            <div className="flex justify-center gap-2 mb-6 pt-16">
              {[1, 2, 3, 4, 5].map((star) => (
                <span 
                  key={star} 
                  className="text-yellow-400 text-2xl animate-pulse"
                  style={{ 
                    animationDelay: `${star * 0.2}s`,
                    animationDuration: '2s'
                  }}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Header */}
            <div className="mb-16">
              <h2 className="text-5xl font-bold text-white mb-4 animate-fade-in-up">Our User Reviews</h2>
              <p className="text-blue-200 text-lg animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                Real feedback from users who want a better job search experience.
              </p>
            </div>

            {/* Testimonials Carousel */}
            <div className="relative max-w-7xl mx-auto">
              {/* Enlarged Egg Image - Positioned at top edge of central chatbox */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-16 z-20 animate-float">
                
              </div>

              <div className="relative overflow-hidden">
                <div 
                  className="flex justify-center items-center gap-6 perspective-1000"
                  style={{
                    transform: isSliding ? 'scale(0.95)' : 'scale(1)',
                    opacity: isSliding ? 0.7 : 1,
                    transition: 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}
                >
                  {getVisibleTestimonials().map((testimonial, index) => (
                    <div
                      key={`${testimonial.index}-${currentTestimonialIndex}`}
                      className={`rounded-3xl p-8 shadow-2xl transition-all duration-700 ease-in-out transform-gpu backdrop-blur-lg border border-white border-opacity-20 flex-shrink-0 ${
                        testimonial.displayIndex === 0 
                          ? 'scale-110 z-20 opacity-100 rotate-0' 
                          : testimonial.displayIndex === -1
                          ? 'scale-95 opacity-70 -rotate-2'
                          : testimonial.displayIndex === 1
                          ? 'scale-95 opacity-70 rotate-2'
                          : 'scale-90 opacity-40'
                      }`}
                      style={{ 
                        width: testimonial.displayIndex === 0 ? '400px' : '360px',
                        minHeight: '340px',
                        background: 'rgba(255, 255, 255, 0.15)',
                        backdropFilter: 'blur(20px)',
                        filter: testimonial.displayIndex === 0 ? 'brightness(1.05)' : 'brightness(0.9)',
                        transformStyle: 'preserve-3d',
                        transform: `${testimonial.displayIndex === 0 ? 'scale(1.1) translateX(0px) rotateY(0deg)' : 
                                   testimonial.displayIndex === -1 ? 'scale(0.95) translateX(-32px) rotateY(-2deg)' : 
                                   testimonial.displayIndex === 1 ? 'scale(0.95) translateX(32px) rotateY(2deg)' :
                                   testimonial.displayIndex === -2 ? 'scale(0.9) translateX(-64px) rotateY(-5deg)' :
                                   'scale(0.9) translateX(64px) rotateY(5deg)'}`,
                        transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    >
                    {/* Orange Rating Dots with Animation */}
                    <div className="flex justify-center gap-1 mb-6">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <div
                          key={i}
                          className="w-2.5 h-2.5 rounded-full animate-scale-in"
                          style={{ 
                            backgroundColor: '#ff9800',
                            animationDelay: `${i * 0.1}s`
                          }}
                        ></div>
                      ))}
                    </div>

                    {/* Large Quote Marks with Animation */}
                    <div className="flex justify-end mb-4">
                      <div className="text-6xl font-bold text-white opacity-80 animate-fade-in transform transition-all duration-500">"</div>
                    </div>

                    {/* Quote Text with Frosted Glass Background */}
                    <div className="mb-8 px-4">
                      <p className="text-white text-sm leading-relaxed text-justify animate-fade-in-up" style={{ 
                        animationDelay: '0.3s',
                        textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                      }}>
                        {testimonial.quote}
                      </p>
                    </div>

                    {/* Author with Slide-in Animation */}
                    <div className="flex items-center gap-3 px-4 animate-slide-in-bottom" style={{ animationDelay: '0.5s' }}>
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white border-opacity-30 transition-transform duration-300 hover:scale-110">
                        <Image
                          src={testimonial.avatar}
                          alt={testimonial.author}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-left">
                        <h4 className="font-semibold text-white text-sm">{testimonial.author}</h4>
                        <p className="text-xs text-blue-200">{testimonial.title}</p>
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              </div>

              {/* Enhanced Navigation Arrows */}
              <button
                onClick={prevTestimonialSlide}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-40 text-white p-4 rounded-full transition-all duration-300 hover:scale-110 backdrop-blur-sm border border-white border-opacity-20"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              <button
                onClick={nextTestimonialSlide}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-40 text-white p-4 rounded-full transition-all duration-300 hover:scale-110 backdrop-blur-sm border border-white border-opacity-20"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Enhanced Dots Indicator */}
            <div className="flex justify-center gap-3 mt-16">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonialIndex(index)}
                  className={`h-3 rounded-full transition-all duration-300 hover:scale-125 ${
                    index === currentTestimonialIndex
                      ? 'w-8 bg-white shadow-lg'
                      : 'w-3 bg-white bg-opacity-40 hover:bg-opacity-60'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Bottom Curvature */}
          <div className="absolute bottom-0 left-0 w-full">
            <svg
              viewBox="0 0 1440 150"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full transform rotate-180"
            >
              <path d="M0 150C360 0 1080 0 1440 150V0H0V150Z" fill="#ABE5FF" />
            </svg>
          </div>

          {/* Custom CSS for enhanced animations */}
          <style jsx>{`
            @keyframes fade-in-up {
              from {
                opacity: 0;
                transform: translateY(30px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes fade-in {
              from {
                opacity: 0;
              }
              to {
                opacity: 1;
              }
            }
            
            @keyframes scale-in {
              from {
                opacity: 0;
                transform: scale(0);
              }
              to {
                opacity: 1;
                transform: scale(1);
              }
            }
            
            @keyframes slide-in-bottom {
              from {
                opacity: 0;
                transform: translateY(20px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }
            
            @keyframes float {
              0%, 100% {
                transform: translateY(0px);
              }
              50% {
                transform: translateY(-8px);
              }
            }
            
            @keyframes gentle-bounce {
              0%, 100% {
                transform: translateY(0px) translateX(-50%);
              }
              50% {
                transform: translateY(-200px) translateX(-50%);
              }
            }
            
            @keyframes trophy-bounce {
              0%, 100% {
                transform: translateX(-50%) translateY(0px);
              }
              50% {
                transform: translateX(-50%) translateY(-20px);
              }
            }
            
            .animate-fade-in-up {
              animation: fade-in-up 0.8s ease-out forwards;
            }
            
            .animate-fade-in {
              animation: fade-in 0.6s ease-out forwards;
            }
            
            .animate-scale-in {
              animation: scale-in 0.4s ease-out forwards;
            }
            
            .animate-slide-in-bottom {
              animation: slide-in-bottom 0.6s ease-out forwards;
            }
            
            .animate-float {
              animation: float 4s ease-in-out infinite;
            }
            
            .animate-gentle-bounce {
              animation: gentle-bounce 1s ease-in-out infinite;
            }
            
            .animate-trophy-bounce {
              animation: trophy-bounce 3s ease-in-out infinite;
            }
            
            .perspective-1000 {
              perspective: 1000px;
            }
            
            .transform-gpu {
              transform: translateZ(0);
              backface-visibility: hidden;
            }
          `}</style>
        </div>
      </div>
    </section>
  );
}
