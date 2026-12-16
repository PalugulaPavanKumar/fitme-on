import React, { useState, useRef, useEffect } from 'react';
import { Link2, Upload, X, RefreshCw, Shirt, CheckCircle2, AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { api } from '../services/api';

const SAMPLE_GARMENTS = [
  {
    id: 'kurta-white',
    name: 'Festive Silk Kurta',
    category: 'Traditional',
    url: '/samples/kurta-white.png',
  },
  {
    id: 'blazer-violet',
    name: 'Designer Violet Blazer',
    category: 'Formal',
    url: '/samples/blazer-violet.png',
  },
  {
    id: 'jacket-leather',
    name: 'Classic Biker Leather Jacket',
    category: 'Outerwear',
    url: '/samples/jacket-leather.png',
  },
  {
    id: 'shirt-denim',
    name: 'Casual Denim Shirt',
    category: 'Casual',
    url: '/samples/shirt-denim.png',
  },
];

interface GarmentSelectorProps {
  garmentFile: File | null;
  garmentUrl: string | null;
  onGarmentChange: (data: { file: File | null; url: string | null; title?: string | null }) => void;
  maxSizeMb?: number;
}

export const GarmentSelector: React.FC<GarmentSelectorProps> = ({
  garmentFile,
  garmentUrl,
  onGarmentChange,
  maxSizeMb = 10,
}) => {
  const [activeTab, setActiveTab] = useState<'samples' | 'url' | 'upload'>('samples');
  const [inputUrl, setInputUrl] = useState<string>('');
  const [isLoadingUrl, setIsLoadingUrl] = useState<boolean>(false);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [extractedTitle, setExtractedTitle] = useState<string | null>(null);

  const [previewFileUrl, setPreviewFileUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manage garment preview object URL
  useEffect(() => {
    if (!garmentFile) {
      if (previewFileUrl) {
        URL.revokeObjectURL(previewFileUrl);
        setPreviewFileUrl(null);
      }
      return;
    }

    const url = URL.createObjectURL(garmentFile);
    setPreviewFileUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [garmentFile]);

  // Handle URL extraction via backend SSRF-protected endpoint
  const handleLoadProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setUrlError(null);

    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setUrlError('Please enter a clothing product URL.');
      return;
    }

    try {
      new URL(trimmed);
    } catch {
      setUrlError('Please enter a valid web URL starting with https:// or http://');
      return;
    }

    setIsLoadingUrl(true);
    try {
      const result = await api.extractProduct(trimmed);
      if (result.success && result.image_url) {
        setExtractedTitle(result.title);
        onGarmentChange({
          file: null,
          url: result.image_url,
          title: result.title,
        });
      } else {
        setUrlError('Unable to extract garment image from this link. Please upload the garment photo directly.');
      }
    } catch (err: any) {
      setUrlError(
        err.message || 'Product extraction failed or access was restricted. Please upload a garment photo instead.'
      );
    } finally {
      setIsLoadingUrl(false);
    }
  };

  const handleValidateFile = (file: File) => {
    setUploadError(null);

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setUploadError('Unsupported format. Please upload a JPG, JPEG, PNG, or WebP garment photo.');
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setUploadError(`Garment photo exceeds the ${maxSizeMb} MB limit.`);
      return;
    }

    onGarmentChange({
      file,
      url: null,
      title: file.name,
    });
  };

  const handleClearGarment = () => {
    setInputUrl('');
    setExtractedTitle(null);
    setUrlError(null);
    setUploadError(null);
    onGarmentChange({ file: null, url: null, title: null });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const isSelected = !!garmentFile || !!garmentUrl;

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-violet-50 flex items-center justify-center text-violet-600">
            <Shirt className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-zinc-900 text-base">2. Clothing Selection</h3>
            <p className="text-xs text-zinc-500">Paste e-commerce link or upload garment image</p>
          </div>
        </div>
        {isSelected && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Selected
          </span>
        )}
      </div>

      {/* Tabs */}
      {!isSelected && (
        <div className="flex rounded-xl bg-zinc-100 p-1 mb-4 text-xs font-medium border border-zinc-200/60">
          <button
            type="button"
            onClick={() => setActiveTab('samples')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'samples' ? 'bg-white text-zinc-900 shadow-sm font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-brand-600" />
            Sample Outfits
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'upload' ? 'bg-white text-zinc-900 shadow-sm font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Photo
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`flex-1 py-1.5 rounded-lg flex items-center justify-center gap-1.5 transition-all ${
              activeTab === 'url' ? 'bg-white text-zinc-900 shadow-sm font-semibold' : 'text-zinc-600 hover:text-zinc-900'
            }`}
          >
            <Link2 className="w-3.5 h-3.5" />
            Paste Link
          </button>
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={e => {
          if (e.target.files && e.target.files[0]) {
            handleValidateFile(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      <div className="flex-1 flex flex-col justify-center">
        {/* Active Selection Preview */}
        {isSelected ? (
          <div className="relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-950 aspect-[3/4] max-h-[380px] w-full flex items-center justify-center group mx-auto">
            {(previewFileUrl || garmentUrl) ? (
              <img
                src={previewFileUrl || garmentUrl || undefined}
                alt={extractedTitle || 'Garment preview'}
                className="w-full h-full object-contain p-2 bg-zinc-900"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 text-zinc-400">
                <Loader2 className="w-6 h-6 animate-spin text-brand-400" />
                <span className="text-xs">Loading garment preview...</span>
              </div>
            )}
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
              <button
                type="button"
                onClick={handleClearGarment}
                className="px-3 py-2 rounded-lg bg-white/90 hover:bg-white text-zinc-800 text-xs font-semibold shadow flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Choose Another
              </button>
              <button
                type="button"
                onClick={handleClearGarment}
                className="px-3 py-2 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold shadow flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>

            {/* Garment Title / Origin info */}
            <div className="absolute bottom-2 left-2 right-2 bg-black/70 backdrop-blur-sm text-white/95 px-3 py-1.5 rounded-lg text-[11px] truncate pointer-events-none">
              {extractedTitle ? (
                <span>{extractedTitle}</span>
              ) : garmentFile ? (
                <span>Uploaded: {garmentFile.name}</span>
              ) : (
                <span>Product Item</span>
              )}
            </div>
          </div>
        ) : (
          <div>
            {/* TAB A: Curated Sample Outfits */}
            {activeTab === 'samples' && (
              <div className="space-y-3">
                <p className="text-[11px] text-zinc-500">
                  Select a studio-cutout sample outfit to preview instant fitting:
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {SAMPLE_GARMENTS.map(sample => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => {
                        onGarmentChange({
                          file: null,
                          url: sample.url,
                          title: sample.name,
                        });
                      }}
                      className="group p-2.5 rounded-xl border border-zinc-200 hover:border-brand-400 hover:bg-brand-50/30 transition-all text-left flex items-center gap-2.5 active:scale-98"
                    >
                      <div className="w-12 h-12 rounded-lg bg-zinc-100 flex items-center justify-center p-1 shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                        <img
                          src={sample.url}
                          alt={sample.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-zinc-800 truncate group-hover:text-brand-700">
                          {sample.name}
                        </p>
                        <span className="text-[10px] text-zinc-400 font-medium">
                          {sample.category}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB B: Product Link Extraction */}
            {activeTab === 'url' && (
              <div className="space-y-4">
                <form onSubmit={handleLoadProduct} className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                      Online Clothing Link
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        value={inputUrl}
                        onChange={e => setInputUrl(e.target.value)}
                        placeholder="Paste your clothing product link (e.g. Zara, ASOS, Nordstrom)"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-zinc-300 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
                        disabled={isLoadingUrl}
                      />
                      <Link2 className="w-4 h-4 text-zinc-400 absolute left-3 top-3 pointer-events-none" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoadingUrl || !inputUrl.trim()}
                    className="w-full py-2.5 px-4 rounded-xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold shadow-sm transition flex items-center justify-center gap-2"
                  >
                    {isLoadingUrl ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-300" />
                        Fetching Product Garment...
                      </>
                    ) : (
                      'Load Product'
                    )}
                  </button>
                </form>

                {urlError && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200/80 text-amber-800 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                      <p className="font-medium">{urlError}</p>
                      <button
                        type="button"
                        onClick={() => setActiveTab('upload')}
                        className="mt-1 text-brand-700 hover:text-brand-900 font-semibold underline underline-offset-2 inline-flex items-center gap-1"
                      >
                        Upload garment image manually instead &rarr;
                      </button>
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-zinc-400 text-center">
                  URL requests are protected with server-side SSRF validation and timeout bounds.
                </p>
              </div>
            )}

            {/* TAB B: Manual Garment Image Upload */}
            {activeTab === 'upload' && (
              <div>
                <div
                  onDragOver={e => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={e => {
                    e.preventDefault();
                    setIsDragging(false);
                  }}
                  onDrop={e => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                      handleValidateFile(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[260px] ${
                    isDragging
                      ? 'border-violet-500 bg-violet-50/50'
                      : 'border-zinc-300 hover:border-violet-400 hover:bg-zinc-50/70'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-violet-100/70 text-violet-700 flex items-center justify-center mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="font-medium text-zinc-800 text-xs mb-1">
                    Drag & drop garment photo, or <span className="text-violet-600 underline">browse</span>
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    JPG, JPEG, PNG, WebP (Max {maxSizeMb} MB)
                  </p>
                </div>

                {/* Helpful tip for photo quality */}
                <div className="mt-3 bg-amber-50/60 border border-amber-200/60 rounded-xl p-2.5 text-[11px] text-amber-900 flex items-start gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Photo Tip:</strong> For the most realistic fit, upload clothing photos with a plain background, or crop off phone screenshot search/status bars.
                  </span>
                </div>

                {uploadError && (
                  <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
