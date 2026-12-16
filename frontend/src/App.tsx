import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { TryOnPage } from './pages/TryOnPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { NotificationToast } from './components/NotificationToast';
import type { ToastMessage } from './components/NotificationToast';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'try-on' | 'how-it-works' | 'privacy'>('home');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { ...toast, id }]);

    // Auto dismiss non-error/non-setup after 5 seconds
    if (toast.type !== 'error' && toast.type !== 'setup_required') {
      window.setTimeout(() => {
        removeToast(id);
      }, 5000);
    }
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleTabChange = (tab: 'home' | 'try-on' | 'how-it-works' | 'privacy') => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (tab === 'how-it-works') {
      setActiveTab('home');
      window.setTimeout(() => {
        const el = document.getElementById('how-it-works');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-zinc-900 font-sans selection:bg-brand-100 selection:text-brand-900">
      {/* Top Navigation */}
      <Navbar activeTab={activeTab} setActiveTab={handleTabChange} />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage
            onStartTryOn={() => handleTabChange('try-on')}
            onViewPrivacy={() => handleTabChange('privacy')}
          />
        )}

        {activeTab === 'try-on' && (
          <TryOnPage
            onBackToHome={() => handleTabChange('home')}
            addToast={addToast}
          />
        )}

        {activeTab === 'privacy' && (
          <PrivacyPage onBackToHome={() => handleTabChange('home')} />
        )}
      </main>

      {/* Global Notifications / Alert Toasts */}
      <NotificationToast toasts={toasts} onDismiss={removeToast} />

      {/* Footer */}
      <Footer setActiveTab={handleTabChange} />
    </div>
  );
};

export default App;
