'use client';

import React, { useState } from 'react';
import Header from '../components/Header';
import HeroSection from '../components/HeroSection';
import HowItWorksSection from '../components/HowItWorksSection';
import AboutSection from '../components/AboutSection';
import TestimonialsSection from '../components/TestimonialsSection';
import DownloadSection from '../components/DownloadSection';
import Footer from '../components/Footer';
import AuthModal from '../components/AuthModal';
import OnboardingModal from '../components/OnboardingModal';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState('home');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [showOnboarding, setShowOnboarding] = useState(false);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
  };

  const handleAuthClick = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleGetStarted = () => {
    setShowOnboarding(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header 
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onAuthClick={handleAuthClick}
      />
      
      <main>
        {activeTab === 'home' && (
          <>
            <HeroSection onGetStarted={handleGetStarted} />
            <HowItWorksSection />
          </>
        )}
        
        {activeTab === 'about' && <AboutSection onGetStarted={handleGetStarted} />}
        
        {activeTab === 'testimonials' && <TestimonialsSection />}
        
        {activeTab === 'download' && <DownloadSection />}
      </main>

      <Footer />

      {/* Floating App Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <button
          onClick={() => window.open('/webapp', '_blank')}
          className="bg-blue-600 hover:bg-blue-400 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2"
        >
          Enter App
          <i className="fas fa-arrow-right text-sm"></i>
        </button>
      </div>

      {/* Modals */}
      {showAuthModal && (
        <AuthModal
          mode={authMode}
          onClose={() => setShowAuthModal(false)}
          onModeChange={setAuthMode}
        />
      )}

      {showOnboarding && (
        <OnboardingModal onClose={() => setShowOnboarding(false)} />
      )}
    </div>
  );
} 