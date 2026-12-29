import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, Lock, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { buildDefaultBookingWhatsAppUrl, BUSINESS_INFO } from '../lib/config';

export const Footer: React.FC = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#C9A24D]/25 bg-[#111111] text-[#FAF8F5]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <BrandLogo variant="light" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#D8D1C6]/75">
              {BUSINESS_INFO.tagline}. Crafting warm, memorable wedding stages,
              birthday backdrops, baby showers, and custom setups led by{' '}
              {BUSINESS_INFO.ownerName}.
            </p>
            <div className="mt-6 flex items-center gap-3">
              <a
                href={BUSINESS_INFO.phoneHref}
                aria-label="Call AJ Decoration"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A24D]/35 bg-white/5 text-[#DFC37E] transition hover:border-[#D32F2F] hover:bg-[#D32F2F] hover:text-white"
              >
                <Phone className="h-4 w-4" />
              </a>
              <a
                href={buildDefaultBookingWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp AJ Decoration"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A24D]/35 bg-white/5 text-[#DFC37E] transition hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @aj_events_vpm"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C9A24D]/35 bg-white/5 text-[#DFC37E] transition hover:border-[#D32F2F] hover:bg-[#D32F2F] hover:text-white"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A24D]">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D8D1C6]/80">
              <li>
                <a href="#home" className="transition hover:text-white">
                  Home
                </a>
              </li>
              <li>
                <a href="#services" className="transition hover:text-white">
                  Services
                </a>
              </li>
              <li>
                <a href="#gallery" className="transition hover:text-white">
                  Our Work
                </a>
              </li>
              <li>
                <a href="#feedback" className="transition hover:text-white">
                  Customer Feedback
                </a>
              </li>
              <li>
                <a href="#contact" className="transition hover:text-white">
                  Contact &amp; Booking
                </a>
              </li>
            </ul>
          </div>

          {/* Services Summary */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C9A24D]">
              Get In Touch
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#D8D1C6]/80">
              <li>
                <span className="text-[#FAF8F5] font-medium">
                  {BUSINESS_INFO.ownerName}
                </span>{' '}
                — Owner
              </li>
              <li>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="transition hover:text-[#DFC37E]"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={BUSINESS_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-[#DFC37E]"
                >
                  Instagram: {BUSINESS_INFO.instagramHandle}
                </a>
              </li>
              <li className="text-xs text-[#C8C0B4]">{BUSINESS_INFO.serviceArea}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#B9B0A3] sm:flex-row">
          <p>
            © {year} {BUSINESS_INFO.brandName} ({BUSINESS_INFO.altBrandName}). All rights
            reserved.
          </p>

          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-[#9D9589] transition hover:text-[#DFC37E]"
          >
            <Lock className="h-3 w-3" />
            <span>Admin Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
};
