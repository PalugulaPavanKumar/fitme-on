import React from 'react';
import { ShieldCheck, Lock, Clock, Trash2, Server, EyeOff, AlertTriangle, CheckCircle2, ArrowLeft } from 'lucide-react';

interface PrivacyPageProps {
  onBackToHome: () => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onBackToHome }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12 animate-fade-in">
      {/* Header */}
      <div className="space-y-4 border-b border-zinc-200 pb-8">
        <button
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 font-medium transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </button>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Data Transparency & Architecture</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-zinc-900 tracking-tight">
          Privacy Policy & Security Architecture
        </h1>
        <p className="text-sm text-zinc-600 leading-relaxed">
          FitMe AI treats personal body photographs as sensitive data. This page transparently discloses how images are processed, where they travel, how long they exist, and how you can permanently delete them.
        </p>
      </div>

      {/* 1. What Data We Process */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center">
            <Lock className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-zinc-900">1. Data Collected & Processed</h2>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs space-y-3 text-xs sm:text-sm text-zinc-600 leading-relaxed">
          <p>
            When using the virtual try-on feature, we process:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-zinc-700 pl-2">
            <li>
              <strong>Person Photo:</strong> The image you select of yourself, used exclusively to detect pose, body contour, and synthesize the virtual outfit.
            </li>
            <li>
              <strong>Garment Item:</strong> An image file or e-commerce URL of the clothing item you wish to try on.
            </li>
            <li>
              <strong>Guest Session Identifier:</strong> A cryptographically generated random session token stored in your browser session to isolate your images from other users without requiring mandatory user registration.
            </li>
          </ul>
          <p className="pt-2 text-zinc-500 text-xs">
            We do <strong>not</strong> require your name, social media login, or payment details for guest try-ons.
          </p>
        </div>
      </section>

      {/* 2. Why Images Are Needed & Processing Flow */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center">
            <Server className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-zinc-900">2. Why Images Are Needed & Processing Pipeline</h2>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs space-y-3 text-xs sm:text-sm text-zinc-600 leading-relaxed">
          <p>
            Virtual fitting room synthesis requires high-performance neural networks. To render realistic clothing folds, lighting, and garment drape:
          </p>
          <ol className="list-decimal list-inside space-y-2 text-zinc-700 pl-2">
            <li>
              Your photo is uploaded to our secure backend over encrypted transport (HTTPS).
            </li>
            <li>
              The backend prepares the person image and garment image, applying strict server-side validation.
            </li>
            <li>
              The images are transmitted to the configured virtual try-on engine (such as Fashn.ai or Replicate IDM-VTON) to compute the neural synthesis.
            </li>
            <li>
              The synthesized result image is returned to your private session for inspection and download.
            </li>
          </ol>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Accurate Disclosure:</strong> Because AI virtual try-on models require intensive GPU inference, photos leave your browser to be processed on server infrastructure. We do not make misleading claims that images never leave the device.
            </span>
          </div>
        </div>
      </section>

      {/* 3. Third-Party AI Providers & Retention */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-zinc-900">3. AI Providers & Data Retention Timelines</h2>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs space-y-4 text-xs sm:text-sm text-zinc-600 leading-relaxed">
          <div>
            <h3 className="font-semibold text-zinc-900 mb-1">Configured AI Providers:</h3>
            <p>
              Depending on server deployment settings, FitMe AI orchestrates inference with either:
            </p>
            <ul className="list-disc list-inside space-y-1 text-zinc-700 pl-2 mt-1">
              <li>
                <strong>Fashn.ai:</strong> Dedicated e-commerce virtual try-on API. Under standard API terms, input images are processed in transient memory for inference.
              </li>
              <li>
                <strong>Replicate (IDM-VTON):</strong> Hosted containerized open-source virtual try-on models. Images are supplied via signed ephemeral inputs.
              </li>
            </ul>
          </div>

          <div className="border-t border-zinc-100 pt-3">
            <h3 className="font-semibold text-zinc-900 mb-1">Local Backend Retention:</h3>
            <p>
              Temporary files stored on our server have a strict time-to-live (TTL) of <strong>30 minutes</strong>. An automatic background sweeper runs regularly to delete expired files.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Verified Deletion */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
            <Trash2 className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-zinc-900">4. Verified Instant Deletion</h2>
        </div>
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs space-y-3 text-xs sm:text-sm text-zinc-600 leading-relaxed">
          <p>
            You do not have to wait for the 30-minute timer. At any time, you can click the <strong className="text-rose-700">“Delete My Photos”</strong> button on the results screen.
          </p>
          <p>
            This action sends an authenticated request to <code>DELETE /api/session</code>, which physically removes:
          </p>
          <ul className="list-disc list-inside space-y-1 text-zinc-700 pl-2">
            <li>Your uploaded person photo.</li>
            <li>Your uploaded or extracted garment image.</li>
            <li>All AI-synthesized try-on results.</li>
            <li>All associated job metadata records.</li>
          </ul>
        </div>
      </section>

      {/* 5. Project Owner Configuration Checklist */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center">
            <EyeOff className="w-4 h-4" />
          </div>
          <h2 className="text-lg font-bold text-zinc-900">
            5. Project Owner Configuration Checklist (For Production)
          </h2>
        </div>
        <div className="bg-brand-50/50 rounded-2xl p-6 border border-brand-200/80 shadow-xs space-y-3 text-xs sm:text-sm text-zinc-700">
          <p className="font-medium text-brand-950">
            Before deploying FitMe AI to public production users, verify the following configuration items:
          </p>
          <div className="space-y-2 pt-1">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
              <span>
                <strong>HTTPS Enforcement:</strong> Ensure all web traffic is forced over HTTPS with modern TLS 1.3 certificates.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
              <span>
                <strong>AI Provider Business Agreement:</strong> Confirm that your Fashn.ai or Replicate organization agreement includes zero-data-retention and non-training clauses for consumer data.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
              <span>
                <strong>CORS Restriction:</strong> Replace <code>ALLOWED_ORIGINS=http://localhost:5173</code> in <code>.env</code> with your verified production domain only.
              </span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-brand-700 shrink-0 mt-0.5" />
              <span>
                <strong>Contact Information:</strong> Update the designated privacy and legal contact email below with your company's official address.
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Contact Information */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-zinc-900">6. Privacy & Security Contact</h2>
        <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-xs text-xs sm:text-sm text-zinc-600 space-y-2">
          <p>
            For privacy inquiries, security vulnerability disclosures, or data requests:
          </p>
          <p className="font-semibold text-zinc-900">
            Email: <a href="mailto:privacy@fitme.ai" className="text-brand-600 hover:underline">privacy@fitme.ai</a>
          </p>
          <p className="text-xs text-zinc-400">
            *FitMe AI Open-Source Virtual Fitting Architecture. Last updated: October 2026.
          </p>
        </div>
      </section>
    </div>
  );
};
