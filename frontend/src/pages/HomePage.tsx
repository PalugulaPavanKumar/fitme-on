import React from 'react';
import { Sparkles, ArrowRight, UploadCloud, ShieldCheck, Zap, Lock, EyeOff, Trash2, CheckCircle2 } from 'lucide-react';
import { ComparisonSlider } from '../components/ComparisonSlider';

interface HomePageProps {
  onStartTryOn: () => void;
  onViewPrivacy: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onStartTryOn, onViewPrivacy }) => {
  return (
    <div className="space-y-24">
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-6 sm:pt-20 lg:pt-24 overflow-hidden">
        {/* Soft decorative background glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-brand-300/30 via-violet-200/20 to-transparent blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-800 text-xs font-semibold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            <span>Next-Generation Virtual Fitting Room</span>
          </div>

          {/* Heading & Tagline */}
          <div className="max-w-3xl mx-auto space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-zinc-900 leading-tight">
              Try It On <span className="bg-gradient-to-r from-brand-600 to-violet-500 bg-clip-text text-transparent">Before You Buy It.</span>
            </h1>
            <p className="text-lg sm:text-xl text-zinc-600 max-w-2xl mx-auto leading-relaxed">
              Visualize your favorite online outfits on you with AI. Say goodbye to sizing doubts, return hassles, and guessing games.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onStartTryOn}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-sm shadow-lg hover:shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-2.5 group"
            >
              <span>Try It On Now</span>
              <ArrowRight className="w-4 h-4 text-brand-300 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onViewPrivacy}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white hover:bg-zinc-50 text-zinc-700 font-semibold text-sm border border-zinc-200 shadow-xs transition flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              <span>Explore Privacy Guarantees</span>
            </button>
          </div>

          {/* Micro trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> No mandatory account required
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Automatic 30-min photo purge
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Identity & skin tone preserved
            </span>
          </div>
        </div>
      </section>

      {/* 2. Before-and-After Interactive Demonstration */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Interactive AI Preview
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
            See the Transformation in Action
          </h2>
          <p className="text-sm text-zinc-500 max-w-lg mx-auto">
            Slide horizontally to compare the original studio photo with the AI-draped outfit.
          </p>
        </div>

        <div className="max-w-md mx-auto">
          <ComparisonSlider
            originalImage="/samples/model-before.jpg"
            tryOnImage="/samples/model-after.jpg"
            originalLabel="Casual Tee"
            tryOnLabel="Violet Designer Blazer"
          />
        </div>

        <div className="text-center mt-6">
          <p className="text-xs text-zinc-400">
            *FitMe AI creates synthetic visual previews. Does not represent a guarantee of manufacturer clothing fit or sizing.
          </p>
        </div>
      </section>

      {/* 3. Three Feature Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Feature 1 */}
          <div className="bg-white rounded-3xl p-8 border border-zinc-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mb-6">
                <UploadCloud className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-2">Easy Upload</h3>
              <p className="text-zinc-600 text-sm leading-relaxed mb-4">
                Upload your portrait from any device, or simply paste any e-commerce garment URL. Our SSRF-safe link extractor pulls the clothing item instantly.
              </p>
            </div>
            <ul className="text-xs text-zinc-500 space-y-1.5 border-t border-zinc-100 pt-4">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                JPG, PNG, WebP up to 10 MB
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Protected link extraction
              </li>
            </ul>
          </div>

          {/* Feature 2 */}
          <div className="bg-white rounded-3xl p-8 border border-brand-200/80 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-100/50 rounded-full blur-2xl -z-0" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-brand-600 text-white flex items-center justify-center mb-6 shadow-md shadow-brand-500/20">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-2">AI-Powered Try-On</h3>
              <p className="text-zinc-600 text-sm leading-relaxed mb-4">
                State-of-the-art virtual fitting algorithms drape the selected garment naturally across your pose while preserving your face, hairstyle, and skin tone.
              </p>
            </div>
            <ul className="text-xs text-zinc-500 space-y-1.5 border-t border-zinc-100 pt-4">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Fashn.ai & Replicate IDM-VTON ready
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Realistic lighting & natural drape
              </li>
            </ul>
          </div>

          {/* Feature 3 */}
          <div className="bg-white rounded-3xl p-8 border border-zinc-200/80 shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-violet-100 text-violet-700 flex items-center justify-center mb-6">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-zinc-900 mb-2">Privacy First</h3>
              <p className="text-zinc-600 text-sm leading-relaxed mb-4">
                Your body photos are treated as sensitive data. We enforce isolated guest sessions, never train AI models on your photos, and purge data in 30 minutes.
              </p>
            </div>
            <ul className="text-xs text-zinc-500 space-y-1.5 border-t border-zinc-100 pt-4">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Instant 1-click photo purge
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                Zero public photo galleries
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-bold uppercase tracking-widest text-brand-600">
            Simple 3-Step Process
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
            How FitMe AI Works
          </h2>
          <p className="text-sm text-zinc-500 max-w-lg mx-auto">
            From browsing clothes online to visualizing them on your body in under a minute.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          {/* Step 1 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs relative">
            <div className="w-10 h-10 rounded-full bg-zinc-900 text-white font-bold text-sm flex items-center justify-center mb-4">
              1
            </div>
            <h4 className="text-base font-bold text-zinc-900 mb-1.5">Upload Your Photo</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Upload a front-facing photo of yourself. For optimal fitting accuracy, choose a well-lit photo wearing fitted casual clothing.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs relative">
            <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center mb-4">
              2
            </div>
            <h4 className="text-base font-bold text-zinc-900 mb-1.5">Pick the Garment</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Paste the product link from your favorite clothing store or upload a picture of a shirt, dress, jacket, or suit you want to try.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs relative">
            <div className="w-10 h-10 rounded-full bg-zinc-900 text-white font-bold text-sm flex items-center justify-center mb-4">
              3
            </div>
            <h4 className="text-base font-bold text-zinc-900 mb-1.5">Review & Compare</h4>
            <p className="text-xs text-zinc-600 leading-relaxed">
              Give explicit AI consent, generate your virtual outfit, inspect with our comparison slider, download high-res results, or wipe your photos.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Privacy and Security Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-zinc-900 to-zinc-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl border border-zinc-800">
          <div className="max-w-3xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-800 text-brand-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Customer Data Safeguards</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Privacy & Security Without Compromise
            </h2>

            <p className="text-sm text-zinc-300 leading-relaxed">
              Personal images represent sensitive identity data. FitMe AI implements strict security policies to protect you every step of the way:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 text-brand-400">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Verified Deletion</h4>
                  <p className="text-[11px] text-zinc-400">Purge your uploaded portraits and generated results instantly at any time.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 text-brand-400">
                  <EyeOff className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">No Public Galleries</h4>
                  <p className="text-[11px] text-zinc-400">Images are strictly private to your isolated session token. No public links.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 text-brand-400">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Never Used for Training</h4>
                  <p className="text-[11px] text-zinc-400">Your photos are never used to train public machine learning models.</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0 text-brand-400">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-white">Server-side SSRF Defense</h4>
                  <p className="text-[11px] text-zinc-400">Product links are verified against internal network attacks and cloud metadata abuse.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex items-center gap-4">
              <button
                onClick={onStartTryOn}
                className="px-6 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold transition shadow"
              >
                Start Your Try-On
              </button>
              <button
                onClick={onViewPrivacy}
                className="text-xs text-zinc-300 hover:text-white font-medium underline underline-offset-4"
              >
                Read our complete Privacy Policy &rarr;
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
