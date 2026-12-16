import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

interface ComparisonSliderProps {
  originalImage: string;
  tryOnImage: string;
  originalLabel?: string;
  tryOnLabel?: string;
  className?: string;
}

export const ComparisonSlider: React.FC<ComparisonSliderProps> = ({
  originalImage,
  tryOnImage,
  originalLabel = 'Original',
  tryOnLabel = 'FitMe AI Try-On',
  className = '',
}) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (clientX: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
      setSliderPosition(percentage);
    },
    []
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isDragging) return;
      handleMove(e.touches[0].clientX);
    },
    [isDragging, handleMove]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;
      handleMove(e.clientX);
    },
    [isDragging, handleMove]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      setSliderPosition(prev => Math.max(0, prev - 5));
    } else if (e.key === 'ArrowRight') {
      setSliderPosition(prev => Math.min(100, prev + 5));
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative select-none overflow-hidden rounded-2xl shadow-xl border border-zinc-200/80 bg-zinc-950 aspect-[3/4] max-h-[620px] w-full mx-auto ${className}`}
      onMouseDown={() => setIsDragging(true)}
      onTouchStart={() => setIsDragging(true)}
      tabIndex={0}
      role="slider"
      aria-valuenow={Math.round(sliderPosition)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Comparison slider between original and virtual outfit"
      onKeyDown={handleKeyDown}
    >
      {/* Background: Try-On Outfit Image (Right Side) */}
      <img
        src={tryOnImage}
        alt="AI Virtual Try-On Result"
        className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
      />

      {/* Try-On Result Badge */}
      <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-xs font-semibold bg-brand-600/90 text-white backdrop-blur-sm shadow-sm pointer-events-none">
        {tryOnLabel}
      </div>

      {/* Foreground: Original Image with Clip Path (Left Side) */}
      <div
        className="absolute inset-0 overflow-hidden pointer-events-none"
        style={{
          clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
        }}
      >
        <img
          src={originalImage}
          alt="Original Person Photo"
          className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none"
        />

        {/* Original Badge */}
        <div className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-900/80 text-white backdrop-blur-sm shadow-sm pointer-events-none">
          {originalLabel}
        </div>
      </div>

      {/* Draggable Divider Line & Knob */}
      <div
        className="absolute top-0 bottom-0 z-20 pointer-events-none"
        style={{ left: `${sliderPosition}%`, transform: 'translateX(-50%)' }}
      >
        <div className="w-0.5 h-full bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white text-zinc-800 shadow-lg flex items-center justify-center border-2 border-brand-500 hover:scale-110 active:scale-95 transition-transform pointer-events-auto cursor-ew-resize">
          <ChevronsLeftRight className="w-4 h-4 text-brand-600" />
        </div>
      </div>

      {/* Interactive Helper Hint */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full text-[11px] font-medium bg-black/60 text-white/90 backdrop-blur-sm pointer-events-none">
        Drag slider or use arrow keys to compare
      </div>
    </div>
  );
};
