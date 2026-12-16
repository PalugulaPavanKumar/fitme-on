import React from 'react';
import { Shirt, ShieldCheck, Lock, Heart } from 'lucide-react';

interface FooterProps {
  setActiveTab: (tab: 'home' | 'try-on' | 'how-it-works' | 'privacy') => void;
}

export const Footer: React.FC<FooterProps> = ({ setActiveTab }) => {
  return (
    <footer className="bg-white border-t border-zinc-200 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-brand-400 flex items-center justify-center text-white">
                <Shirt className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold tracking-tight text-zinc-900">
                FitMe<span className="text-brand-600">.ai</span>
              </span>
            </div>
            <p className="text-xs text-zinc-600 max-w-sm leading-relaxed">
              Try It On Before You Buy It. Visualize your favorite online outfits on you with privacy-first virtual fitting room technology.
            </p>
            <div className="flex items-center gap-2 pt-2 text-[11px] text-zinc-500">
              <Lock className="w-3.5 h-3.5 text-brand-600" />
              <span>Zero training on customer photos • Automatic 30-min data expiration</span>
            </div>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-900 uppercase tracking-wider mb-3">
              Application
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <button
                  onClick={() => setActiveTab('home')}
                  className="hover:text-brand-600 transition"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('try-on')}
                  className="hover:text-brand-600 transition"
                >
                  Virtual Try-On Room
                </button>
              </li>
              <li>
                <button
                  onClick={() => setActiveTab('how-it-works')}
                  className="hover:text-brand-600 transition"
                >
                  How It Works
                </button>
              </li>
            </ul>
          </div>

          {/* Privacy & Legal */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-900 uppercase tracking-wider mb-3">
              Trust & Security
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600">
              <li>
                <button
                  onClick={() => setActiveTab('privacy')}
                  className="hover:text-brand-600 transition flex items-center gap-1"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
                  Privacy Policy & Retention
                </button>
              </li>
              <li>
                <a
                  href="mailto:support@fitme.ai"
                  className="hover:text-brand-600 transition"
                >
                  Contact & Security Inquiries
                </a>
              </li>
              <li className="text-[11px] text-zinc-400 pt-2">
                Disclaimer: FitMe AI is a visual styling tool and does not warranty manufacturer clothing fit or sizing.
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-400">
          <p>© {new Date().getFullYear()} FitMe AI. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Crafted for confident and sustainable fashion shopping <Heart className="w-3 h-3 text-brand-400" />
          </p>
        </div>
      </div>
    </footer>
  );
};
