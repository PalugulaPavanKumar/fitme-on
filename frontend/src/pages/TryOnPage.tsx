import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Sparkles, Loader2, ArrowLeft, KeyRound, AlertCircle, Zap } from 'lucide-react';
import { PersonUpload } from '../components/PersonUpload';
import { GarmentSelector } from '../components/GarmentSelector';
import { ConsentSection } from '../components/ConsentModal';
import { TryOnResults } from '../components/TryOnResults';
import { ProviderSetupModal } from '../components/ProviderSetupModal';
import { api } from '../services/api';
import type { TryOnJob } from '../types';
import type { ToastMessage } from '../components/NotificationToast';

interface TryOnPageProps {
  onBackToHome: () => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
}

export const TryOnPage: React.FC<TryOnPageProps> = ({ onBackToHome, addToast }) => {
  // Upload States
  const [personFile, setPersonFile] = useState<File | null>(null);
  const [garmentFile, setGarmentFile] = useState<File | null>(null);
  const [garmentUrl, setGarmentUrl] = useState<string | null>(null);
  const [garmentTitle, setGarmentTitle] = useState<string | null>(null);
  const [hasConsent, setHasConsent] = useState<boolean>(false);

  // Setup modal and active engine status
  const [isSetupModalOpen, setIsSetupModalOpen] = useState<boolean>(false);
  const [providerInfo, setProviderInfo] = useState<{ active_provider: string; is_configured: boolean }>({
    active_provider: 'demo',
    is_configured: true,
  });

  const refreshProviderStatus = useCallback(() => {
    api.getProviderStatus()
      .then(info => {
        setProviderInfo({ active_provider: info.active_provider, is_configured: info.is_configured });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    refreshProviderStatus();
  }, [refreshProviderStatus]);

  // Job & Execution States
  const [activeJob, setActiveJob] = useState<TryOnJob | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationProgress, setGenerationProgress] = useState<number>(0);
  const [generationMessage, setGenerationMessage] = useState<string>('');
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [setupRequired, setSetupRequired] = useState<boolean>(false);

  // Result display
  const [originalPreviewUrl, setOriginalPreviewUrl] = useState<string | null>(null);
  const [resultImageUrl, setResultImageUrl] = useState<string | null>(null);

  const pollingRef = useRef<number | null>(null);

  // Initialize session on mount
  useEffect(() => {
    api.initSession().catch(err => {
      console.warn('Session init warning:', err);
    });
  }, []);

  // Update original photo preview URL
  useEffect(() => {
    if (personFile) {
      const url = URL.createObjectURL(personFile);
      setOriginalPreviewUrl(url);
      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setOriginalPreviewUrl(null);
    }
  }, [personFile]);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingRef.current) {
        window.clearTimeout(pollingRef.current);
      }
    };
  }, []);

  const handleStartGeneration = async () => {
    if (!personFile) {
      addToast({
        type: 'warning',
        title: 'Missing Person Photo',
        message: 'Please upload a photo of yourself first.',
      });
      return;
    }

    if (!garmentFile && !garmentUrl) {
      addToast({
        type: 'warning',
        title: 'Missing Garment',
        message: 'Please select a clothing item by pasting a link or uploading a photo.',
      });
      return;
    }

    if (!hasConsent) {
      addToast({
        type: 'warning',
        title: 'Consent Required',
        message: 'Please check the explicit AI processing consent box to continue.',
      });
      return;
    }

    setIsGenerating(true);
    setGenerationError(null);
    setSetupRequired(false);
    setGenerationProgress(10);
    setGenerationMessage('Securing images and starting virtual fitting...');

    try {
      const job = await api.submitTryOn(personFile, garmentFile, garmentUrl, hasConsent);
      setActiveJob(job);
      pollJobProgress(job.job_id);
    } catch (err: any) {
      setIsGenerating(false);
      const isMissingCreds = Boolean(
        err.setup_required ||
        err.message?.toLowerCase().includes('credential') ||
        err.message?.toLowerCase().includes('missing') ||
        err.message?.toLowerCase().includes('api key')
      );

      if (isMissingCreds) {
        setSetupRequired(true);
        setIsSetupModalOpen(true);
        setGenerationError(null);
        addToast({
          type: 'setup_required',
          title: 'AI Provider Setup Required',
          message:
            'Please connect your Fashn.ai or Replicate API key in the setup dialog to enable real AI generation.',
        });
      } else {
        setGenerationError(err.message || 'An error occurred during outfit generation.');
        addToast({
          type: 'error',
          title: 'Try-On Failed',
          message: err.message || 'An error occurred during outfit generation.',
        });
      }
    }
  };

  const handleSetupSuccess = (configuredProvider: string) => {
    setSetupRequired(false);
    setGenerationError(null);
    refreshProviderStatus();
    addToast({
      type: 'success',
      title: 'AI Engine Ready!',
      message: `${configuredProvider.toUpperCase()} is active. Click "Generate My Outfit" to start!`,
    });
  };

  const pollJobProgress = async (jobId: string) => {
    try {
      const job = await api.getJobStatus(jobId);
      setActiveJob(job);
      setGenerationProgress(job.progress);
      setGenerationMessage(job.message || 'Processing AI try-on...');

      if (job.status === 'completed') {
        setIsGenerating(false);
        const authenticatedResultUrl = api.getResultImageUrl(jobId);
        setResultImageUrl(authenticatedResultUrl);
        addToast({
          type: 'success',
          title: 'Virtual Try-On Complete!',
          message: 'Your outfit preview has been successfully synthesized.',
        });
      } else if (job.status === 'failed') {
        setIsGenerating(false);
        setGenerationError(job.error || 'Virtual try-on processing failed.');
        if (job.error?.toLowerCase().includes('credential') || job.error?.toLowerCase().includes('api key')) {
          setSetupRequired(true);
        }
        addToast({
          type: 'error',
          title: 'Virtual Try-On Error',
          message: job.error || 'Failed to synthesize outfit.',
        });
      } else {
        // Poll again in 1.5s
        pollingRef.current = window.setTimeout(() => pollJobProgress(jobId), 1500);
      }
    } catch (err: any) {
      setIsGenerating(false);
      setGenerationError(err.message || 'Could not retrieve job status.');
    }
  };

  const handleTryAnotherGarment = () => {
    setGarmentFile(null);
    setGarmentUrl(null);
    setGarmentTitle(null);
    setResultImageUrl(null);
    setActiveJob(null);
    setGenerationError(null);
  };

  const handleUploadNewPhoto = () => {
    setPersonFile(null);
    setGarmentFile(null);
    setGarmentUrl(null);
    setGarmentTitle(null);
    setResultImageUrl(null);
    setActiveJob(null);
    setGenerationError(null);
    setHasConsent(false);
  };

  const handleDeleteSession = async () => {
    try {
      await api.purgeSession();
      handleUploadNewPhoto();
      addToast({
        type: 'info',
        title: 'Photos Permanently Deleted',
        message: 'All your temporary photos, results, and session data have been purged.',
      });
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Purge Error',
        message: err.message || 'Could not complete deletion.',
      });
    }
  };

  const canGenerate = !!personFile && (!!garmentFile || !!garmentUrl) && hasConsent && !isGenerating;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in">
      {/* Top Breadcrumb & Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <button
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-900 mb-2 font-medium transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </button>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
            Virtual Try-On Room
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Upload your picture, select your outfit, and experience real-time AI styling.
          </p>
        </div>

        {/* Header Right: AI Key Setup & Step indicator */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => setIsSetupModalOpen(true)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold shadow-xs transition ${
              providerInfo.active_provider === 'demo'
                ? 'border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800'
                : providerInfo.is_configured
                ? 'border-brand-300 bg-brand-50 hover:bg-brand-100 text-brand-800'
                : 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900'
            }`}
          >
            {providerInfo.active_provider === 'demo' ? (
              <>
                <Zap className="w-3.5 h-3.5 text-emerald-600" />
                <span>Demo Engine (Ready)</span>
              </>
            ) : providerInfo.is_configured ? (
              <>
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                <span>{providerInfo.active_provider === 'replicate' ? 'Replicate' : 'Fashn.ai'} (Active)</span>
              </>
            ) : (
              <>
                <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                <span>Connect AI Key</span>
              </>
            )}
          </button>

          {/* Step indicator */}
          <div className="flex items-center gap-2 text-xs font-semibold">
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center ${
              personFile ? 'bg-brand-600 text-white' : 'bg-zinc-200 text-zinc-600'
            }`}
          >
            1
          </span>
          <div className="w-6 h-0.5 bg-zinc-200" />
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center ${
              garmentFile || garmentUrl ? 'bg-brand-600 text-white' : 'bg-zinc-200 text-zinc-600'
            }`}
          >
            2
          </span>
          <div className="w-6 h-0.5 bg-zinc-200" />
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center ${
              resultImageUrl ? 'bg-brand-600 text-white' : 'bg-zinc-200 text-zinc-600'
            }`}
          >
            3
          </span>
        </div>
      </div>
    </div>

      {/* Engine Status Banner */}
      {providerInfo.active_provider === 'demo' ? (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-4 rounded-2xl bg-amber-50/80 border border-amber-200/90 text-amber-900 text-xs">
          <div className="flex items-center gap-2.5">
            <Zap className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              <strong>Local Demo Mode Active:</strong> You are using the offline preview simulator. To get studio-quality AI fitting (where your jacket is erased and the new outfit is naturally draped like in the example), connect a free <strong>Replicate (IDM-VTON)</strong> or <strong>Fashn.ai</strong> key.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsSetupModalOpen(true)}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold transition shadow-xs flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Switch to Neural AI
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-brand-50/80 border border-brand-200/90 text-brand-900 text-xs">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
            <span>
              <strong>Neural AI Connected ({providerInfo.active_provider.toUpperCase()}):</strong> True virtual try-on is active. Old clothes will be seamlessly replaced with realistic fabric drape, lighting, and wrinkles.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsSetupModalOpen(true)}
            className="text-brand-700 hover:text-brand-900 font-semibold underline text-xs ml-2"
          >
            Change Engine
          </button>
        </div>
      )}

      {/* Main Content Area */}
      {resultImageUrl && originalPreviewUrl ? (
        /* Results View */
        <TryOnResults
          personImageUrl={originalPreviewUrl}
          resultImageUrl={resultImageUrl}
          onTryAnotherGarment={handleTryAnotherGarment}
          onUploadNewPhoto={handleUploadNewPhoto}
          onDeleteSession={handleDeleteSession}
        />
      ) : (
        /* Input & Generation View */
        <div className="space-y-8">
          {/* 2-Column Upload Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <PersonUpload
              personFile={personFile}
              onFileSelect={file => setPersonFile(file)}
              maxSizeMb={10}
            />

            <GarmentSelector
              garmentFile={garmentFile}
              garmentUrl={garmentUrl}
              onGarmentChange={data => {
                setGarmentFile(data.file);
                setGarmentUrl(data.url);
                setGarmentTitle(data.title || null);
              }}
              maxSizeMb={10}
            />
          </div>

          {/* Privacy Consent Section */}
          <ConsentSection consent={hasConsent} onConsentChange={setHasConsent} />

          {/* Setup Required Warning (When AI credentials are not yet configured) */}
          {setupRequired && (
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/80 p-5 shadow-sm animate-fade-in text-amber-900 space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-900 flex items-center justify-center shrink-0">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold">AI Provider Credentials Setup Required</h4>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    FitMe AI requires genuine virtual try-on credentials and strictly refuses to fabricate fake mock results.
                    To enable real AI try-on generation:
                  </p>
                  <div className="text-xs font-mono bg-white/80 p-3 rounded-lg border border-amber-200 mt-2 space-y-1">
                    <p className="text-zinc-500 font-sans text-[11px] mb-1">
                      Add your key in <code>backend/.env</code>:
                    </p>
                    <p className="text-amber-950 font-semibold">
                      FASHN_API_KEY=your_key_here
                    </p>
                    <p className="text-zinc-500 font-sans text-[11px] pt-1">
                      (Or set <code>VTO_PROVIDER=replicate</code> and <code>REPLICATE_API_TOKEN=...</code>)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsSetupModalOpen(true)}
                    className="mt-2.5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition active:scale-95"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Enter API Key in Browser</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Generic Error Notice */}
          {generationError && !setupRequired && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 text-xs flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
              <div className="flex-1">
                <span className="font-semibold">Processing Notice: </span>
                <span>{generationError}</span>
              </div>
            </div>
          )}

          {/* Action Trigger Area */}
          <div className="flex flex-col items-center justify-center gap-4 pt-4">
            {isGenerating ? (
              <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl p-6 shadow-md text-center space-y-4 animate-fade-in">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-brand-600" />
                  <span className="text-sm font-bold text-zinc-900">
                    AI Virtual Fitting in Progress...
                  </span>
                </div>

                <p className="text-xs text-zinc-600 font-medium">
                  {generationMessage || 'Processing outfit draping...'}
                </p>
                {garmentTitle && (
                  <p className="text-[11px] text-zinc-500 truncate">
                    Fitting: <span className="font-semibold text-zinc-700">{garmentTitle}</span>
                  </p>
                )}
                {activeJob && (
                  <p className="text-[10px] text-zinc-400 font-mono">
                    Session Job: {activeJob.job_id.slice(0, 8)}...
                  </p>
                )}

                {/* Progress Bar */}
                <div className="w-full bg-zinc-100 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-brand-600 h-2.5 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.max(10, generationProgress)}%` }}
                  />
                </div>

                <p className="text-[11px] text-zinc-400">
                  Preserving your identity, pose, and natural skin tone. This takes ~15–30 seconds.
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleStartGeneration}
                disabled={!canGenerate}
                className="w-full sm:w-auto px-10 py-4 rounded-2xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white font-bold text-base shadow-lg hover:shadow-xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 cursor-pointer disabled:cursor-not-allowed group"
              >
                <Sparkles className="w-5 h-5 text-brand-300 group-hover:rotate-12 transition-transform" />
                <span>Generate My Outfit</span>
              </button>
            )}

            {!canGenerate && !isGenerating && (
              <p className="text-xs text-zinc-400">
                Complete photo upload, garment selection, and check AI consent to generate.
              </p>
            )}
          </div>
        </div>
      )}
      {/* Provider Setup Modal */}
      <ProviderSetupModal
        isOpen={isSetupModalOpen}
        onClose={() => setIsSetupModalOpen(false)}
        onSuccess={handleSetupSuccess}
      />
    </div>
  );
};
