import React, { useEffect, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { BUSINESS_INFO } from '../lib/config';

interface NavbarProps {
  onBookClick?: () => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Services', href: '#services' },
  { label: 'Our Work', href: '#gallery' },
  { label: 'Feedback', href: '#feedback' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({ onBookClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  const handleBookClick = () => {
    setMenuOpen(false);
    if (onBookClick) {
      onBookClick();
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || menuOpen
          ? 'border-b border-[#C9A24D]/25 bg-[#FAF8F5]/95 shadow-sm backdrop-blur-md'
          : 'bg-gradient-to-b from-[#111111]/75 via-[#111111]/35 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#home"
          onClick={handleNavClick}
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A24D] rounded-lg"
          aria-label="AJ Decoration Home"
        >
          <BrandLogo variant={scrolled || menuOpen ? 'dark' : 'light'} />
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`text-sm font-medium tracking-wide transition-colors hover:text-[#D32F2F] ${
                scrolled ? 'text-[#2B2926]' : 'text-[#FAF8F5]/90'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={BUSINESS_INFO.phoneHref}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold tracking-wide transition ${
              scrolled
                ? 'border-[#111111]/15 text-[#111111] hover:border-[#C9A24D] hover:bg-[#F3E9D2]/40'
                : 'border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
            }`}
          >
            <Phone className="h-3.5 w-3.5 text-[#C9A24D]" />
            <span>Call Now</span>
          </a>
          <button
            type="button"
            onClick={handleBookClick}
            className="inline-flex items-center justify-center rounded-full bg-[#D32F2F] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white shadow-sm transition hover:bg-[#B71C1C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D32F2F]/50"
          >
            Book Event
          </button>
        </div>

        {/* Mobile Actions */}
        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={BUSINESS_INFO.phoneHref}
            aria-label={`Call ${BUSINESS_INFO.phoneDisplay}`}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
              scrolled || menuOpen
                ? 'border-[#C9A24D]/40 bg-white text-[#111111]'
                : 'border-white/30 bg-white/15 text-white backdrop-blur-sm'
            }`}
          >
            <Phone className="h-4 w-4 text-[#C9A24D]" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition ${
              scrolled || menuOpen
                ? 'border-[#111111]/15 bg-white text-[#111111]'
                : 'border-white/30 bg-white/15 text-white backdrop-blur-sm'
            }`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="border-t border-[#C9A24D]/20 bg-[#FAF8F5] px-4 pb-6 pt-3 shadow-lg lg:hidden animate-fade-up">
          <nav className="flex flex-col divide-y divide-[#111111]/8" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={handleNavClick}
                className="py-3.5 text-base font-medium text-[#111111] transition hover:text-[#D32F2F]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <a
              href={BUSINESS_INFO.phoneHref}
              onClick={handleNavClick}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#111111]/15 bg-white px-4 py-3 text-sm font-semibold text-[#111111]"
            >
              <Phone className="h-4 w-4 text-[#C9A24D]" />
              Call Now
            </a>
            <button
              type="button"
              onClick={handleBookClick}
              className="inline-flex items-center justify-center rounded-xl bg-[#D32F2F] px-4 py-3 text-sm font-semibold text-white"
            >
              Book Event
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
