import React, { useState } from 'react';
import { KeyRound, X, ExternalLink, CheckCircle2, AlertCircle, Loader2, Sparkles, Zap } from 'lucide-react';
import { api } from '../services/api';

interface ProviderSetupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (provider: string) => void;
}

export const ProviderSetupModal: React.FC<ProviderSetupModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [provider, setProvider] = useState<'demo' | 'fashn' | 'replicate'>('demo');
  const [apiKey, setApiKey] = useState<string>('');
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (provider !== 'demo') {
      const trimmed = apiKey.trim();
      if (!trimmed) {
        setError('Please paste your API key to continue with cloud AI.');
        return;
      }
    }

    setIsSaving(true);
    try {
      await api.setProviderKey(provider, apiKey.trim());
      onSuccess(provider);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to update provider.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-zinc-200 relative animate-fade-in space-y-6">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0 shadow-sm">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-900">
              Virtual Try-On Engine Setup
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Choose your engine: run instantly in Demo Mode with 0 keys, or connect a cloud AI provider.
            </p>
          </div>
        </div>

        {/* Provider Tabs */}
        <div className="flex rounded-xl bg-zinc-100 p-1 text-xs font-semibold border border-zinc-200/80">
          <button
            type="button"
            onClick={() => {
              setProvider('demo');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              provider === 'demo'
                ? 'bg-white text-zinc-900 shadow-sm font-bold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-brand-600" />
            <span>Instant Demo</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setProvider('fashn');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all ${
              provider === 'fashn'
                ? 'bg-white text-zinc-900 shadow-sm font-bold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Fashn.ai (Cloud)
          </button>
          <button
            type="button"
            onClick={() => {
              setProvider('replicate');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all ${
              provider === 'replicate'
                ? 'bg-white text-zinc-900 shadow-sm font-bold'
                : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            Replicate (Cloud)
          </button>
        </div>

        {/* Tab Content & Explanations */}
        {provider === 'demo' ? (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs space-y-2 text-amber-950">
            <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
              <Zap className="w-4 h-4 text-amber-600" />
              <span>Offline Simulation Mode</span>
            </div>
            <p className="text-[12px] leading-relaxed text-amber-900">
              Runs locally on your computer with <strong>zero API keys</strong> for testing the app workflow. <em>Note:</em> Because it runs offline without an AI GPU diffusion model, it overlays the garment instead of realistically replacing fabric and body contours. For realistic results like in studio try-ons, choose <strong>Replicate (IDM-VTON)</strong> or <strong>Fashn.ai</strong>.
            </p>
          </div>
        ) : provider === 'fashn' ? (
          <div className="rounded-2xl bg-violet-50 border border-violet-200 p-4 text-xs space-y-2.5 text-zinc-700">
            <div className="flex items-center justify-between font-bold text-violet-950 text-sm">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-violet-600" />
                Fashn.ai Neural Engine
              </span>
              <a
                href="https://fashn.ai"
                target="_blank"
                rel="noopener noreferrer"
                className="text-violet-700 hover:text-violet-900 underline inline-flex items-center gap-1 text-xs font-bold"
              >
                Sign up at Fashn.ai <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[12px] text-zinc-600 leading-relaxed">
              Cloud neural network designed specifically for fashion virtual try-on. It preserves identity while naturally rendering clothing folds, textures, and lighting.
            </p>
            <div className="text-[11px] text-violet-900 bg-white/80 p-2.5 rounded-xl border border-violet-200/60 space-y-1 font-mono">
              <div>1. Sign up at <a href="https://fashn.ai" target="_blank" rel="noopener noreferrer" className="underline font-bold">fashn.ai</a> (free credits included)</div>
              <div>2. Copy your API Key (starts with <span className="font-bold">fa-...</span>) and paste below</div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 text-xs space-y-2.5 text-zinc-700">
            <div className="flex items-center justify-between font-bold text-indigo-950 text-sm">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Replicate (IDM-VTON Model)
              </span>
              <a
                href="https://replicate.com/account/api-tokens"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-700 hover:text-indigo-900 underline inline-flex items-center gap-1 text-xs font-bold"
              >
                Get API Token <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-[12px] text-zinc-600 leading-relaxed">
              <strong>IDM-VTON</strong> is the state-of-the-art diffusion try-on model. It automatically segments the body, erases your old shirt or jacket, and generates realistic cloth draping that fits your exact body shape and pose.
            </p>
            <div className="text-[11px] text-indigo-900 bg-white/80 p-2.5 rounded-xl border border-indigo-200/60 space-y-1 font-mono">
              <div>1. Sign in at <a href="https://replicate.com/signin" target="_blank" rel="noopener noreferrer" className="underline font-bold">replicate.com</a> (with GitHub or email)</div>
              <div>2. Copy token from <a href="https://replicate.com/account/api-tokens" target="_blank" rel="noopener noreferrer" className="underline font-bold">replicate.com/account/api-tokens</a> (starts with <span className="font-bold">r8_...</span>)</div>
            </div>
          </div>
        )}

        {/* Input Form (if cloud provider) */}
        <form onSubmit={handleSave} className="space-y-4">
          {provider !== 'demo' && (
            <div>
              <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
                Paste your {provider === 'fashn' ? 'Fashn.ai API Key' : 'Replicate API Token'}:
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder={provider === 'fashn' ? 'fa_live_... or key' : 'r8_...'}
                className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 text-xs font-mono text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                autoFocus
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-700 text-xs font-semibold transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold shadow-sm transition flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Activating...
                </>
              ) : provider === 'demo' ? (
                <>
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  Activate Demo Mode
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  Save & Connect Key
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
