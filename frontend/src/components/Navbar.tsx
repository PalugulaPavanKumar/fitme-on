import React from 'react';
import { Sparkles, Shield, Compass, Shirt } from 'lucide-react';

interface NavbarProps {
  activeTab: 'home' | 'try-on' | 'how-it-works' | 'privacy';
  setActiveTab: (tab: 'home' | 'try-on' | 'how-it-works' | 'privacy') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg p-1"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
            <Shirt className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-zinc-900 group-hover:text-brand-600 transition-colors">
              FitMe<span className="text-brand-600">.ai</span>
            </span>
          </div>
        </button>

        {/* Navigation links */}
        <nav className="hidden md:flex items-center gap-1 bg-zinc-100/70 p-1 rounded-full border border-zinc-200/60">
          <button
            onClick={() => setActiveTab('home')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              activeTab === 'home'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/50'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => setActiveTab('try-on')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'try-on'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Virtual Try-On
          </button>
          <button
            onClick={() => setActiveTab('how-it-works')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'how-it-works'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/50'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            How It Works
          </button>
          <button
            onClick={() => setActiveTab('privacy')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'privacy'
                ? 'bg-white text-zinc-900 shadow-sm'
                : 'text-zinc-600 hover:text-zinc-900 hover:bg-white/50'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            Privacy
          </button>
        </nav>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('try-on')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-4 h-4 text-brand-300" />
            <span>Try It On Now</span>
          </button>
        </div>
      </div>

      {/* Mobile nav sub-bar */}
      <div className="flex md:hidden border-t border-zinc-200/60 bg-white/95 px-4 py-2 justify-around">
        <button
          onClick={() => setActiveTab('home')}
          className={`text-xs font-medium py-1 px-2.5 rounded-lg ${
            activeTab === 'home' ? 'text-brand-600 font-semibold' : 'text-zinc-600'
          }`}
        >
          Home
        </button>
        <button
          onClick={() => setActiveTab('try-on')}
          className={`text-xs font-medium py-1 px-2.5 rounded-lg ${
            activeTab === 'try-on' ? 'text-brand-600 font-semibold' : 'text-zinc-600'
          }`}
        >
          Try-On
        </button>
        <button
          onClick={() => setActiveTab('how-it-works')}
          className={`text-xs font-medium py-1 px-2.5 rounded-lg ${
            activeTab === 'how-it-works' ? 'text-brand-600 font-semibold' : 'text-zinc-600'
          }`}
        >
          Steps
        </button>
        <button
          onClick={() => setActiveTab('privacy')}
          className={`text-xs font-medium py-1 px-2.5 rounded-lg ${
            activeTab === 'privacy' ? 'text-brand-600 font-semibold' : 'text-zinc-600'
          }`}
        >
          Privacy
        </button>
      </div>
    </header>
  );
};
