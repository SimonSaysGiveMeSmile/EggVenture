'use client';

import React, { useState } from 'react';
import Image from 'next/image';

export default function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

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

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + testimonials.length) % testimonials.length);
  };

  const getVisibleTestimonials = () => {
    const visible = [];
    for (let i = 0; i < 3; i++) {
      const index = (currentIndex + i) % testimonials.length;
      visible.push({ ...testimonials[index], index });
    }
    return visible;
  };

  return (
    <section className="relative py-20 overflow-hidden" style={{ backgroundColor: '#1e2a5a', marginBottom: '-1px' }}>
      {/* Top Curvature - Copy from HowItWorksSection */}
      <div className="absolute top-0 left-0 w-full">
        <svg
          viewBox="0 0 1440 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full"
        >
          <path d="M0 0C360 150 1080 150 1440 0V150H0V0Z" fill="#1e2a5a" />
        </svg>
      </div>


      {/* Enhanced Decorative Stars - More stars added */}
      <div className="absolute top-20 left-20 z-10 animate-pulse">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path d="M20 0L24.5 15.5L40 20L24.5 24.5L20 40L15.5 24.5L0 20L15.5 15.5L20 0Z" fill="rgba(255,255,255,0.3)"/>
        </svg>
      </div>
      <div className="absolute top-20 right-20 z-10 animate-pulse" style={{ animationDelay: '1s' }}>
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <path d="M20 0L24.5 15.5L40 20L24.5 24.5L20 40L15.5 24.5L0 20L15.5 15.5L20 0Z" fill="rgba(255,255,255,0.3)"/>
        </svg>
      </div>
      <div className="absolute top-40 left-80 z-10 animate-pulse" style={{ animationDelay: '2s' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 0L14.7 9.3L24 12L14.7 14.7L12 24L9.3 14.7L0 12L9.3 9.3L12 0Z" fill="rgba(255,255,255,0.2)"/>
        </svg>
      </div>
      <div className="absolute top-40 right-80 z-10 animate-pulse" style={{ animationDelay: '0.5s' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M12 0L14.7 9.3L24 12L14.7 14.7L12 24L9.3 14.7L0 12L9.3 9.3L12 0Z" fill="rgba(255,255,255,0.2)"/>
        </svg>
      </div>

      {/* Additional Decorative Stars - Enhanced Coverage */}
      <div className="absolute top-32 left-60 z-10 animate-pulse" style={{ animationDelay: '1.5s' }}>
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 0L12.25 7.75L20 10L12.25 12.25L10 20L7.75 12.25L0 10L7.75 7.75L10 0Z" fill="rgba(255,255,255,0.15)"/>
        </svg>
      </div>
      <div className="absolute top-60 right-60 z-10 animate-pulse" style={{ animationDelay: '2.5s' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" fill="rgba(255,255,255,0.2)"/>
        </svg>
      </div>
      <div className="absolute bottom-32 left-40 z-10 animate-pulse" style={{ animationDelay: '3s' }}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path d="M14 0L17.15 10.85L28 14L17.15 17.15L14 28L10.85 17.15L0 14L10.85 10.85L14 0Z" fill="rgba(255,255,255,0.25)"/>
        </svg>
      </div>
      <div className="absolute bottom-20 right-32 z-10 animate-pulse" style={{ animationDelay: '0.8s' }}>
        <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
          <path d="M16 0L19.6 12.4L32 16L19.6 19.6L16 32L12.4 19.6L0 16L12.4 12.4L16 0Z" fill="rgba(255,255,255,0.3)"/>
        </svg>
      </div>
      <div className="absolute top-72 left-32 z-10 animate-pulse" style={{ animationDelay: '1.8s' }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M9 0L11.025 6.975L18 9L11.025 11.025L9 18L6.975 11.025L0 9L6.975 6.975L9 0Z" fill="rgba(255,255,255,0.18)"/>
        </svg>
      </div>
      <div className="absolute top-80 right-40 z-10 animate-pulse" style={{ animationDelay: '2.2s' }}>
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
          <path d="M11 0L13.475 8.525L22 11L13.475 13.475L11 22L8.525 13.475L0 11L8.525 8.525L11 0Z" fill="rgba(255,255,255,0.22)"/>
        </svg>
      </div>
      <div className="absolute bottom-60 left-20 z-10 animate-pulse" style={{ animationDelay: '3.5s' }}>
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
          <path d="M13 0L15.925 10.075L26 13L15.925 15.925L13 26L10.075 15.925L0 13L10.075 10.075L13 0Z" fill="rgba(255,255,255,0.2)"/>
        </svg>
      </div>
      <div className="absolute bottom-40 right-20 z-10 animate-pulse" style={{ animationDelay: '1.2s' }}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 0L8.575 5.425L14 7L8.575 8.575L7 14L5.425 8.575L0 7L5.425 5.425L7 0Z" fill="rgba(255,255,255,0.16)"/>
        </svg>
      </div>

      {/* NEW ADDITIONAL STARS - Enhanced Background */}
      <div className="absolute top-16 left-1/2 z-10 animate-pulse" style={{ animationDelay: '4s' }}>
        <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
          <path d="M7.5 0L9.18 5.82L15 7.5L9.18 9.18L7.5 15L5.82 9.18L0 7.5L5.82 5.82L7.5 0Z" fill="rgba(255,255,255,0.25)"/>
        </svg>
      </div>
      <div className="absolute top-48 left-1/4 z-10 animate-pulse" style={{ animationDelay: '4.5s' }}>
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
          <path d="M15 0L18.375 11.625L30 15L18.375 18.375L15 30L11.625 18.375L0 15L11.625 11.625L15 0Z" fill="rgba(255,255,255,0.2)"/>
        </svg>
      </div>
      <div className="absolute top-64 right-1/4 z-10 animate-pulse" style={{ animationDelay: '5s' }}>
        <svg width="25" height="25" viewBox="0 0 25 25" fill="none">
          <path d="M12.5 0L15.31 9.69L25 12.5L15.31 15.31L12.5 25L9.69 15.31L0 12.5L9.69 9.69L12.5 0Z" fill="rgba(255,255,255,0.18)"/>
        </svg>
      </div>
      <div className="absolute top-96 left-16 z-10 animate-pulse" style={{ animationDelay: '5.5s' }}>
        <svg width="19" height="19" viewBox="0 0 19 19" fill="none">
          <path d="M9.5 0L11.63 7.37L19 9.5L11.63 11.63L9.5 19L7.37 11.63L0 9.5L7.37 7.37L9.5 0Z" fill="rgba(255,255,255,0.22)"/>
        </svg>
      </div>
      <div className="absolute bottom-80 right-16 z-10 animate-pulse" style={{ animationDelay: '6s' }}>
        <svg width="21" height="21" viewBox="0 0 21 21" fill="none">
          <path d="M10.5 0L12.86 8.14L21 10.5L12.86 12.86L10.5 21L8.14 12.86L0 10.5L8.14 8.14L10.5 0Z" fill="rgba(255,255,255,0.15)"/>
        </svg>
      </div>
      <div className="absolute top-28 right-1/3 z-10 animate-pulse" style={{ animationDelay: '6.5s' }}>
        <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
          <path d="M8.5 0L10.41 6.59L17 8.5L10.41 10.41L8.5 17L6.59 10.41L0 8.5L6.59 6.59L8.5 0Z" fill="rgba(255,255,255,0.28)"/>
        </svg>
      </div>
      <div className="absolute bottom-24 left-1/3 z-10 animate-pulse" style={{ animationDelay: '7s' }}>
        <svg width="23" height="23" viewBox="0 0 23 23" fill="none">
          <path d="M11.5 0L14.09 8.91L23 11.5L14.09 14.09L11.5 23L8.91 14.09L0 11.5L8.91 8.91L11.5 0Z" fill="rgba(255,255,255,0.19)"/>
        </svg>
      </div>
      <div className="absolute top-52 left-1/2 z-10 animate-pulse" style={{ animationDelay: '7.5s' }}>
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <path d="M6.5 0L7.97 5.03L13 6.5L7.97 7.97L6.5 13L5.03 7.97L0 6.5L5.03 5.03L6.5 0Z" fill="rgba(255,255,255,0.24)"/>
        </svg>
      </div>
      <div className="absolute bottom-48 right-1/2 z-10 animate-pulse" style={{ animationDelay: '8s' }}>
        <svg width="27" height="27" viewBox="0 0 27 27" fill="none">
          <path d="M13.5 0L16.54 10.46L27 13.5L16.54 16.54L13.5 27L10.46 16.54L0 13.5L10.46 10.46L13.5 0Z" fill="rgba(255,255,255,0.21)"/>
        </svg>
      </div>

              <div className="container mx-auto px-4 text-center">
          {/* Star Rating */}
          <div className="flex justify-center gap-2 mb-6 pt-20 z-[100] relative" style={{ zIndex: 100 }}>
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
          <div className="mb-16 z-[100] relative" style={{ zIndex: 100 }}>
            <h2 className="text-5xl font-bold text-white mb-4">Our User Reviews</h2>
            <p className="text-blue-200 text-lg">
              Real feedback from users who want a better job search experience.
          </p>
        </div>

        {/* Testimonials Carousel */}
        <div className="relative max-w-6xl mx-auto z-[100]" style={{ zIndex: 100 }}>
          <div className="flex justify-center items-center gap-8 perspective-1000" style={{ perspective: '1000px' }}>
            {getVisibleTestimonials().map((testimonial, index) => (
              <div
                key={`${testimonial.index}-${currentIndex}`}
                className={`bg-white rounded-3xl p-8 shadow-lg transition-all duration-700 z-[100] relative ${
                  index === 1 
                    ? 'transform scale-110 translate-x-0 opacity-100 z-30' 
                    : index === 0
                    ? 'transform scale-90 -translate-x-4 opacity-70 z-20'
                    : 'transform scale-90 translate-x-4 opacity-70 z-20'
                } ${
                  index === 1 ? 'w-96' : 'w-80'
                }`}
                style={{ 
                  minHeight: '320px', 
                  zIndex: index === 1 ? 100 : 80,
                  filter: index === 1 ? 'brightness(1)' : 'brightness(0.85)',
                  transform: `${index === 1 ? 'scale(1.1) translateX(0px) rotateY(0deg)' : 
                             index === 0 ? 'scale(0.9) translateX(-24px) rotateY(5deg)' : 
                             'scale(0.9) translateX(24px) rotateY(-5deg)'} translateZ(0)`,
                  transition: 'all 0.7s cubic-bezier(0.4, 0, 0.2, 1)',
                  opacity: index === 1 ? 1 : 0.75,
                  boxShadow: index === 1 ? '0 25px 50px -12px rgba(0, 0, 0, 0.25)' : '0 10px 25px -5px rgba(0, 0, 0, 0.1)'
                }}
              >
                {/* Orange Rating Dots */}
                <div className="flex justify-center gap-1 mb-6">
                {[...Array(testimonial.rating)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: '#ff9800' }}
                    ></div>
                ))}
              </div>

                {/* Large Quote Marks */}
                <div className="flex justify-end mb-4">
                  <div className="text-6xl font-bold text-black opacity-60">"</div>
                </div>

                {/* Quote Text */}
                <div className="mb-8 px-4">
                  <p className="text-gray-700 text-sm leading-relaxed text-justify">
                    {testimonial.quote}
                  </p>
              </div>

              {/* Author */}
                <div className="flex items-center gap-3 px-4">
                  <div className="w-10 h-10 rounded-full overflow-hidden">
                  <Image
                    src={testimonial.avatar}
                    alt={testimonial.author}
                      width={40}
                      height={40}
                    className="w-full h-full object-cover"
                  />
                </div>
                  <div className="text-left">
                    <h4 className="font-semibold text-gray-900 text-sm">{testimonial.author}</h4>
                    <p className="text-xs text-gray-600">{testimonial.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Arrows */}
          <button
            onClick={prevSlide}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-3 rounded-full transition-all duration-200 z-[100]"
            style={{ zIndex: 100 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-20 hover:bg-opacity-30 text-white p-3 rounded-full transition-all duration-200 z-[100]"
            style={{ zIndex: 100 }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
            </div>

        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 mt-12 z-[100] relative" style={{ zIndex: 100 }}>
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                index === currentIndex
                  ? 'bg-white'
                  : 'bg-white bg-opacity-40'
              }`}
            />
          ))}
                </div>
      </div>

      {/* Bottom Curvature - Symmetrical */}
      <div className="absolute bottom-0 left-0 w-full" style={{ transform: 'translateY(1px)' }}>
        <svg
          viewBox="0 0 1440 150"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full transform rotate-180"
          preserveAspectRatio="none"
          style={{ display: 'block' }}
        >
          <path d="M0 150C360 0 1080 0 1440 150V0H0V150Z" fill="#ABE5FF" />
          </svg>
      </div>

    </section>
  );
}

export function BottomColorSection() {
  return (
    <section className="py-20 -mt-2" style={{ backgroundColor: '#ABE5FF' }}>
      <div className="container mx-auto px-4">
        {/* Bottom section content can go here */}
      </div>
    </section>
  );
} 