import React, { useState } from 'react';
import { Download, Trash2, RefreshCw, Sparkles, AlertTriangle, Layers, Split } from 'lucide-react';
import { ComparisonSlider } from './ComparisonSlider';

interface TryOnResultsProps {
  personImageUrl: string;
  resultImageUrl: string;
  onTryAnotherGarment: () => void;
  onUploadNewPhoto: () => void;
  onDeleteSession: () => void;
}

export const TryOnResults: React.FC<TryOnResultsProps> = ({
  personImageUrl,
  resultImageUrl,
  onTryAnotherGarment,
  onUploadNewPhoto,
  onDeleteSession,
}) => {
  const [viewMode, setViewMode] = useState<'slider' | 'side-by-side'>('slider');
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState<boolean>(false);

  const handleDownload = async () => {
    try {
      const response = await fetch(resultImageUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `fitme-ai-tryon-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback
      window.open(resultImageUrl, '_blank');
    }
  };

  const handleDeleteConfirmed = async () => {
    setIsDeleting(true);
    try {
      await onDeleteSession();
    } finally {
      setIsDeleting(false);
      setShowConfirmDelete(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header and View Mode Toggle */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl border border-zinc-200/80 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/60 text-brand-700 text-xs font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            AI Virtual Outfit Generated
          </div>
          <h2 className="text-xl font-bold text-zinc-900">Your FitMe AI Preview</h2>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl text-xs font-medium border border-zinc-200/60">
          <button
            type="button"
            onClick={() => setViewMode('slider')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              viewMode === 'slider' ? 'bg-white text-zinc-900 shadow-sm font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Split className="w-3.5 h-3.5" />
            Interactive Slider
          </button>
          <button
            type="button"
            onClick={() => setViewMode('side-by-side')}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              viewMode === 'side-by-side' ? 'bg-white text-zinc-900 shadow-sm font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Side by Side
          </button>
        </div>
      </div>

      {/* Main Comparison Area */}
      {viewMode === 'slider' ? (
        <div className="max-w-md mx-auto">
          <ComparisonSlider
            originalImage={personImageUrl}
            tryOnImage={resultImageUrl}
            originalLabel="Original Photo"
            tryOnLabel="FitMe AI Try-On"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Original Card */}
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 shadow-sm flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Original Photo
              </span>
            </div>
            <div className="relative rounded-xl overflow-hidden aspect-[3/4] w-full bg-zinc-900 flex items-center justify-center">
              <img
                src={personImageUrl}
                alt="Original photo"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          {/* Result Card */}
          <div className="bg-white rounded-2xl border border-brand-200/80 p-4 shadow-sm flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3 px-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Virtual Try-On Result (AI Preview)
              </span>
            </div>
            <div className="relative rounded-xl overflow-hidden aspect-[3/4] w-full bg-zinc-900 flex items-center justify-center">
              <img
                src={resultImageUrl}
                alt="AI Virtual Try-On Result"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-brand-600/90 text-white backdrop-blur-sm">
                AI Preview
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Accuracy & Size Disclaimer */}
      <div className="rounded-xl bg-warm-100 border border-warm-200/80 p-3.5 text-xs text-zinc-600 flex items-start gap-2.5">
        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-zinc-800">Fit & Sizing Disclaimer: </span>
          This visualization is synthesized with AI for styling and outfit aesthetic purposes. It does not certify physical garment size, fabric elasticity, or tailor-grade fit.
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onTryAnotherGarment}
            className="px-4 py-2.5 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold shadow-xs flex items-center gap-2 transition active:scale-95"
          >
            <RefreshCw className="w-3.5 h-3.5 text-zinc-600" />
            Try Another Outfit
          </button>
          <button
            type="button"
            onClick={onUploadNewPhoto}
            className="px-4 py-2.5 rounded-xl bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold shadow-xs flex items-center gap-2 transition active:scale-95"
          >
            Upload New Photo
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shadow-sm flex items-center gap-2 transition active:scale-95"
          >
            <Download className="w-4 h-4" />
            Download Result
          </button>

          {!showConfirmDelete ? (
            <button
              type="button"
              onClick={() => setShowConfirmDelete(true)}
              className="px-3 py-2.5 rounded-xl bg-zinc-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-transparent text-zinc-600 text-xs font-medium transition flex items-center gap-1.5"
              title="Delete all photos and temporary results"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete My Photos
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-xl p-1 animate-fade-in">
              <span className="text-[11px] text-rose-800 font-medium px-2">Purge all data?</span>
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                disabled={isDeleting}
                className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
              <button
                type="button"
                onClick={() => setShowConfirmDelete(false)}
                className="px-2.5 py-1 rounded-lg bg-white text-zinc-700 hover:bg-zinc-100 text-xs"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
