import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { categoryBadgeLabel, formatEventDate } from '../lib/config';
import type { EventPhoto } from '../types';

interface LightboxModalProps {
  photos: EventPhoto[];
  currentIndex: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  photos,
  currentIndex,
  onClose,
  onPrev,
  onNext,
}) => {
  const touchStartX = useRef<number | null>(null);
  const current = photos[currentIndex];

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, onPrev, onNext]);

  if (!current) return null;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    if (Math.abs(delta) > 50) {
      if (delta > 0) onPrev();
      else onNext();
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#0B0A09]/95 p-4 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div
        className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-4 sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 text-xs text-[#E5DFD5]">
          <span className="rounded-full border border-[#C9A24D]/50 bg-[#1C1A18]/80 px-3 py-1 font-semibold uppercase tracking-wider text-[#DFC37E]">
            {categoryBadgeLabel(current.category)}
          </span>
          <span className="tabular-nums opacity-80">
            {currentIndex + 1} / {photos.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close full-screen photo"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-[#D32F2F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Prev Button */}
      {photos.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPrev();
          }}
          aria-label="Previous photo"
          className="absolute left-2.5 top-1/2 z-10 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#111111]/75 text-white transition hover:border-[#C9A24D] hover:bg-[#D32F2F] sm:left-6 sm:h-12 sm:w-12"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}

      {/* Image */}
      <figure
        className="flex max-h-[82vh] w-full max-w-5xl flex-col items-center justify-center animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={current.image_url}
          alt={current.title}
          className="max-h-[70vh] w-auto max-w-full rounded-xl border border-[#C9A24D]/25 object-contain shadow-2xl"
        />
        <figcaption className="mt-4 max-w-2xl text-center">
          <h3 className="font-serif text-lg font-medium text-white sm:text-xl">
            {current.title}
          </h3>
          {current.event_date && (
            <p className="mt-1 text-xs text-[#DFC37E]/85">
              {formatEventDate(current.event_date)}
            </p>
          )}
        </figcaption>
      </figure>

      {/* Next Button */}
      {photos.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onNext();
          }}
          aria-label="Next photo"
          className="absolute right-2.5 top-1/2 z-10 -translate-y-1/2 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#111111]/75 text-white transition hover:border-[#C9A24D] hover:bg-[#D32F2F] sm:right-6 sm:h-12 sm:w-12"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}
    </div>
  );
};
