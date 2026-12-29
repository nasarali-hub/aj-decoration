import React, { useMemo, useState } from 'react';
import { Expand, Instagram, Sparkles } from 'lucide-react';
import {
  BUSINESS_INFO,
  categoryBadgeLabel,
  formatEventDate,
  GALLERY_TABS,
} from '../lib/config';
import type { EventCategory, EventPhoto } from '../types';
import { LightboxModal } from './LightboxModal';

interface GalleryProps {
  photos: EventPhoto[];
  loading: boolean;
  source: 'supabase' | 'starter';
}

export const Gallery: React.FC<GalleryProps> = ({ photos, loading, source }) => {
  const [activeTab, setActiveTab] = useState<'All' | EventCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredPhotos = useMemo(() => {
    if (activeTab === 'All') return photos;
    return photos.filter((photo) => photo.category === activeTab);
  }, [photos, activeTab]);

  const counts = useMemo<Record<'All' | EventCategory, number>>(() => {
    return {
      All: photos.length,
      Wedding: photos.filter((p) => p.category === 'Wedding').length,
      Birthday: photos.filter((p) => p.category === 'Birthday').length,
      'Baby Shower': photos.filter((p) => p.category === 'Baby Shower').length,
      Other: photos.filter((p) => p.category === 'Other').length,
    };
  }, [photos]);

  const handleCloseLightbox = () => setLightboxIndex(null);

  const handlePrev = () => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return (prev - 1 + filteredPhotos.length) % filteredPhotos.length;
    });
  };

  const handleNext = () => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return (prev + 1) % filteredPhotos.length;
    });
  };

  return (
    <section
      id="gallery"
      className="relative bg-[#111111] py-20 text-[#FAF8F5] sm:py-24"
    >
      {/* Ambient gold glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A24D]/45 to-transparent" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(201,162,77,0.08),transparent_40%),radial-gradient(circle_at_85%_85%,rgba(211,47,47,0.08),transparent_40%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#DFC37E]">
            <span className="h-px w-6 bg-[#C9A24D]" />
            Our Previous Work
            <span className="h-px w-6 bg-[#C9A24D]" />
          </div>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Curated Event Portfolio
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#D8D1C6]/85">
            Explore our recent wedding stages, birthday setups, and baby shower decor.
            Tap any setup to view it full screen.
          </p>
        </div>

        {/* Starter showcase notice when owner hasn't uploaded yet */}
        {!loading && source === 'starter' && (
          <div className="mx-auto mt-6 flex max-w-xl items-center justify-center gap-2 rounded-full border border-[#C9A24D]/35 bg-[#C9A24D]/10 px-4 py-1.5 text-center text-xs text-[#E6CD8B]">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              Starter inspiration photos shown — new uploads from Admin appear here automatically.
            </span>
          </div>
        )}

        {/* Filter Tabs */}
        <div
          className="mt-10 flex flex-wrap items-center justify-center gap-2.5"
          role="tablist"
          aria-label="Filter gallery by event category"
        >
          {GALLERY_TABS.map((tab) => {
            const isActive = activeTab === tab.value;
            const count = counts[tab.value];
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setActiveTab(tab.value);
                  setLightboxIndex(null);
                }}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'border-[#D32F2F] bg-[#D32F2F] text-white shadow-[0_8px_22px_-6px_rgba(211,47,47,0.6)]'
                    : 'border-white/15 bg-white/5 text-[#E5DFD5] hover:border-[#C9A24D]/50 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-white/10 text-[#DFC37E]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Loading Skeletons */}
        {loading ? (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/3] animate-pulse rounded-2xl border border-white/10 bg-white/5"
              />
            ))}
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-[#C9A24D]/30 bg-white/[0.03] px-6 py-16 text-center">
            <p className="font-serif text-xl text-white">
              No {activeTab.toLowerCase()} photos published yet
            </p>
            <p className="mt-2 text-sm text-[#D8D1C6]/75">
              Check back soon or browse our latest setups on Instagram.
            </p>
          </div>
        ) : (
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPhotos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(index)}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#C9A24D]/20 bg-[#1C1A18] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D]"
                aria-label={`View ${photo.title}`}
              >
                <img
                  src={photo.image_url}
                  alt={photo.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />

                {/* Badge always lightly visible on mobile, enhanced on hover */}
                <span className="absolute left-3.5 top-3.5 rounded-full border border-[#C9A24D]/50 bg-[#111111]/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#DFC37E] backdrop-blur-sm">
                  {categoryBadgeLabel(photo.category)}
                </span>

                <span className="absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#111111]/60 text-white opacity-90 backdrop-blur-sm transition group-hover:scale-105 group-hover:bg-[#D32F2F] sm:opacity-0 sm:group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>

                {/* Caption overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111111]/92 via-[#111111]/55 to-transparent p-4 pt-12 transition-opacity duration-300 sm:opacity-90 sm:group-hover:opacity-100">
                  <p className="font-serif text-lg font-medium leading-snug text-white">
                    {photo.title}
                  </p>
                  {photo.event_date && (
                    <p className="mt-1 text-xs text-[#DFC37E]/90">
                      {formatEventDate(photo.event_date)}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Instagram CTA */}
        <div className="mt-14 text-center">
          <a
            href={BUSINESS_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 rounded-full border border-[#C9A24D]/45 bg-white/5 px-6 py-3 text-sm font-medium text-[#FAF8F5] transition hover:border-[#C9A24D] hover:bg-[#C9A24D]/15"
          >
            <Instagram className="h-4 w-4 text-[#DFC37E]" />
            <span>
              See more recent setups on Instagram{' '}
              <strong className="font-semibold text-[#DFC37E]">
                {BUSINESS_INFO.instagramHandle}
              </strong>
            </span>
          </a>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxIndex !== null && filteredPhotos[lightboxIndex] && (
        <LightboxModal
          photos={filteredPhotos}
          currentIndex={lightboxIndex}
          onClose={handleCloseLightbox}
          onPrev={handlePrev}
          onNext={handleNext}
        />
      )}
    </section>
  );
};
