import React from 'react';
import { ArrowDown, MessageCircle, Sparkles } from 'lucide-react';
import { BUSINESS_INFO, buildDefaultBookingWhatsAppUrl } from '../lib/config';
import { HERO_FALLBACK_IMAGE } from '../lib/seedData';

interface HeroProps {
  featuredImageUrl?: string | null;
}

export const Hero: React.FC<HeroProps> = ({ featuredImageUrl }) => {
  const heroBg = featuredImageUrl || HERO_FALLBACK_IMAGE;

  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] items-center justify-center overflow-hidden bg-[#111111] pt-20"
    >
      {/* Background stage photograph */}
      <img
        src={heroBg}
        alt="Luxury floral wedding stage decorated with warm fairy lights by AJ Decoration"
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
        loading="eager"
      />

      {/* Rich layered warm charcoal overlay for editorial legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/75 via-[#111111]/55 to-[#111111]/88" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(201,162,77,0.16),transparent_62%)]" />

      {/* Subtle gold frame corners on larger screens */}
      <div className="pointer-events-none absolute inset-6 hidden rounded-3xl border border-[#C9A24D]/20 md:block lg:inset-10" />

      <div className="relative z-10 mx-auto max-w-4xl px-5 py-16 text-center sm:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A24D]/50 bg-[#111111]/55 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E6CD8B] backdrop-blur-sm animate-fade-up">
          <Sparkles className="h-3.5 w-3.5 text-[#C9A24D]" />
          <span>{BUSINESS_INFO.tagline}</span>
        </div>

        <h1
          className="mt-7 font-serif text-4xl font-semibold leading-[1.12] tracking-tight text-[#FAF8F5] sm:text-5xl lg:text-[62px] animate-fade-up"
          style={{ animationDelay: '0.08s' }}
        >
          Turning Your Special Moments Into{' '}
          <span className="italic text-[#DFC37E]">Unforgettable Setups</span>
        </h1>

        <p
          className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#F1ECE4]/90 sm:text-lg animate-fade-up"
          style={{ animationDelay: '0.16s' }}
        >
          Bespoke wedding stage &amp; reception setups, stylish birthday decor, and
          graceful baby shower &amp; naming ceremonies—crafted with circular floral rings,
          warm fairy lights, and fresh garlands by{' '}
          <span className="font-semibold text-white">{BUSINESS_INFO.brandName}</span>.
        </p>

        <div
          className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4 animate-fade-up"
          style={{ animationDelay: '0.24s' }}
        >
          <a
            href="#gallery"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#C9A24D]/60 bg-[#FAF8F5] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#111111] shadow-lg transition hover:bg-[#F3E9D2] sm:w-auto"
          >
            View Our Work
          </a>
          <a
            href={buildDefaultBookingWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#D32F2F] px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-[0_10px_28px_-6px_rgba(211,47,47,0.6)] transition hover:bg-[#B71C1C] sm:w-auto"
          >
            <MessageCircle className="h-4 w-4" />
            Book on WhatsApp
          </a>
        </div>

        {/* Highlight strip */}
        <div
          className="mx-auto mt-12 grid max-w-xl grid-cols-3 divide-x divide-[#C9A24D]/25 border-t border-[#C9A24D]/25 pt-6 text-center animate-fade-up"
          style={{ animationDelay: '0.32s' }}
        >
          <div className="px-2">
            <p className="font-serif text-lg font-semibold text-[#DFC37E] sm:text-xl">
              Weddings
            </p>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-[#E5DFD5]/75">
              Stages &amp; Receptions
            </p>
          </div>
          <div className="px-2">
            <p className="font-serif text-lg font-semibold text-[#DFC37E] sm:text-xl">
              Birthdays
            </p>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-[#E5DFD5]/75">
              Themed Backdrops
            </p>
          </div>
          <div className="px-2">
            <p className="font-serif text-lg font-semibold text-[#DFC37E] sm:text-xl">
              Baby Showers
            </p>
            <p className="mt-0.5 text-[11px] uppercase tracking-wider text-[#E5DFD5]/75">
              Naming Ceremonies
            </p>
          </div>
        </div>
      </div>

      {/* Subtle scroll indicator */}
      <a
        href="#services"
        aria-label="Scroll to Services"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[#C9A24D]/80 transition hover:text-[#DFC37E] sm:flex"
      >
        <span className="text-[10px] uppercase tracking-[0.25em]">Explore</span>
        <ArrowDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
};
