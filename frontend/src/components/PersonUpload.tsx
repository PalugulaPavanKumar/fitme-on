import React, { useRef, useState, useEffect } from 'react';
import { Upload, X, RefreshCw, User, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

interface PersonUploadProps {
  personFile: File | null;
  onFileSelect: (file: File | null) => void;
  maxSizeMb?: number;
}

export const PersonUpload: React.FC<PersonUploadProps> = ({
  personFile,
  onFileSelect,
  maxSizeMb = 10,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Manage preview object URL and revoke when replaced or unmounted
  useEffect(() => {
    if (!personFile) {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      return;
    }

    const url = URL.createObjectURL(personFile);
    setPreviewUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [personFile]);

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      setErrorMessage('Unsupported format. Please upload a JPG, JPEG, PNG, or WebP photo.');
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMessage(`Photo exceeds the ${maxSizeMb} MB size limit. Please upload a smaller image.`);
      return;
    }

    onFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600">
            <User className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-zinc-900 text-base">1. Your Photo</h3>
            <p className="text-xs text-zinc-500">Full-body or upper-body front-facing portrait</p>
          </div>
        </div>
        {personFile && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Ready
          </span>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={handleFileInputChange}
        className="hidden"
        id="person-file-input"
      />

      {/* Upload Box or Image Preview */}
      <div className="flex-1 flex flex-col justify-center">
        {!previewUrl ? (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[300px] ${
              isDragging
                ? 'border-brand-500 bg-brand-50/50 scale-[0.99]'
                : 'border-zinc-300 hover:border-brand-400 hover:bg-zinc-50/70'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-brand-100/70 text-brand-700 flex items-center justify-center mb-4 shadow-sm">
              <Upload className="w-7 h-7" />
            </div>
            <p className="font-medium text-zinc-800 text-sm mb-1">
              Drag & drop your photo here, or <span className="text-brand-600 underline underline-offset-2">browse</span>
            </p>
            <p className="text-xs text-zinc-500 mb-4">
              Supports JPG, JPEG, PNG, WebP (Max {maxSizeMb} MB)
            </p>

            {/* Photo Tip */}
            <div className="bg-warm-50 border border-warm-200/80 rounded-lg p-3 text-left max-w-xs text-xs text-zinc-600 flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <span>
                <strong>Best results tip:</strong> Stand upright against a neutral background with good indoor lighting.
              </span>
            </div>
          </div>
        ) : (
          <div className="relative rounded-xl overflow-hidden border border-zinc-200 bg-zinc-950 aspect-[3/4] max-h-[380px] w-full flex items-center justify-center group mx-auto">
            <img
              src={previewUrl}
              alt="Uploaded person preview"
              className="w-full h-full object-cover object-top"
            />
            {/* Overlay Actions */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-2 rounded-lg bg-white/90 hover:bg-white text-zinc-800 text-xs font-semibold shadow flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <RefreshCw className="w-3.5 h-3.5 text-zinc-700" />
                Change Photo
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="px-3 py-2 rounded-lg bg-rose-600/90 hover:bg-rose-600 text-white text-xs font-semibold shadow flex items-center gap-1.5 transition-transform active:scale-95"
              >
                <X className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>

            {/* File info badge */}
            <div className="absolute bottom-2 left-2 right-2 bg-black/60 backdrop-blur-sm text-white/90 px-3 py-1.5 rounded-lg text-[11px] truncate flex items-center justify-between pointer-events-none">
              <span className="truncate">{personFile?.name}</span>
              <span className="shrink-0 text-zinc-300 ml-2">
                {personFile ? (personFile.size / (1024 * 1024)).toFixed(1) : ''} MB
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Error notification */}
      {errorMessage && (
        <div className="mt-3 p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-rose-700 text-xs flex items-start gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
};
