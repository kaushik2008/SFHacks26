
import React, { useState, useEffect } from 'react';
import { Hero } from './components/Hero';
import { Questionnaire } from './components/Questionnaire';
import { Dashboard } from './components/Dashboard';
import { ChatBot } from './components/ChatBot';
import { AuthModal } from './components/AuthModal';
import { AccessibilityToggle } from './components/AccessibilityToggle';
import { BusinessProfile, ActionCardData, User, AccessibilitySettings } from './types';
import { generateActionPlan, stopSpeech } from './services/geminiService';
import { authService } from './services/authService';

const App: React.FC = () => {
  const [view, setView] = useState<'hero' | 'questionnaire' | 'dashboard'>('hero');
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [actionCards, setActionCards] = useState<ActionCardData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Auth & Accessibility State
  const [user, setUser] = useState<User | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    voiceAssistance: false,
    highContrast: false
  });

  // Initialize User
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      loadUserData(currentUser.id);
    }
  }, []);

  const loadUserData = async (userId: string) => {
      const data = await authService.getUserData(userId);
      if (data) {
          setProfile(data.profile);
          setActionCards(data.cards);
      }
  };

  const handleStart = () => {
    setView('questionnaire');
  };

  const handleFormSubmit = async (data: BusinessProfile) => {
    setProfile(data);
    setIsLoading(true);
    const cards = await generateActionPlan(data);
    setActionCards(cards);
    setIsLoading(false);
    setView('dashboard');

    if (user) {
        authService.saveUserData(user.id, data, cards);
    }
  };

  const handleAuthSuccess = async (loggedInUser: User) => {
      setUser(loggedInUser);
      setIsAuthModalOpen(false);

      if (profile && actionCards.length > 0) {
          await authService.saveUserData(loggedInUser.id, profile, actionCards);
      } else {
          const savedData = await authService.getUserData(loggedInUser.id);
          if (savedData) {
              setProfile(savedData.profile);
              setActionCards(savedData.cards);
              setView('dashboard');
          }
      }
  };

  const handleLogout = () => {
      authService.logout();
      setUser(null);
      setProfile(null);
      setActionCards([]);
      setView('hero');
  };

  return (
    <div className={`min-h-screen bg-white ${accessibility.highContrast ? 'contrast-125' : ''}`}>
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        onSuccess={handleAuthSuccess}
      />

      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center cursor-pointer" onClick={() => setView('hero')}>
               <svg className="h-6 w-6 text-teal-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
               </svg>
              <span className="font-bold text-xl text-teal-700 tracking-tight">YOM</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-6">
                <AccessibilityToggle settings={accessibility} onChange={setAccessibility} />
                
                {/* Global Audio Indicator */}
                <button 
                  onClick={() => stopSpeech()}
                  className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-[10px] font-bold uppercase hover:bg-emerald-100 transition-colors"
                >
                   <span className="flex gap-0.5">
                      <span className="w-0.5 h-2.5 bg-emerald-500 animate-pulse"></span>
                      <span className="w-0.5 h-2.5 bg-emerald-500 animate-pulse delay-75"></span>
                      <span className="w-0.5 h-2.5 bg-emerald-500 animate-pulse delay-150"></span>
                   </span>
                   Stop Audio
                </button>

                <button onClick={() => setView('hero')} className="text-sm font-medium text-gray-500 hover:text-teal-600 transition-colors">Home</button>
                {profile && <button onClick={() => setView('dashboard')} className="text-sm font-medium text-gray-500 hover:text-teal-600 transition-colors">Dashboard</button>}
                
                {user ? (
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-slate-700">Hi, {user.name}</span>
                        <button 
                            onClick={handleLogout}
                            className="text-sm font-medium text-gray-500 hover:text-red-500 transition-colors"
                        >
                            Sign Out
                        </button>
                    </div>
                ) : (
                    <button 
                        onClick={() => setIsAuthModalOpen(true)}
                        className="text-sm font-medium text-gray-500 hover:text-teal-600 transition-colors"
                    >
                        Login
                    </button>
                )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main>
        {view === 'hero' && <Hero onGetStarted={handleStart} />}
        
        {view === 'questionnaire' && (
          <div className="min-h-[calc(100vh-80px)] py-12 px-4 sm:px-6 lg:px-8 bg-gray-50">
            <Questionnaire 
                onSubmit={handleFormSubmit} 
                isLoading={isLoading} 
                accessibility={accessibility} 
            />
          </div>
        )}

        {view === 'dashboard' && profile && (
          <div className="bg-gray-50 min-h-screen">
            <Dashboard 
                profile={profile} 
                cards={actionCards} 
                user={user}
                onSignupClick={() => setIsAuthModalOpen(true)}
                accessibility={accessibility}
            />
          </div>
        )}
      </main>

      {/* Footer (Simplified) */}
      {view === 'hero' && (
        <footer className="bg-white border-t border-gray-100 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                 <p className="text-gray-400 text-sm">&copy; 2026 YOM Inc. All rights reserved.</p>
            </div>
        </footer>
      )}

      {/* Floating Chat */}
      {view !== 'hero' && <ChatBot />}
    </div>
  );
};

export default App;
