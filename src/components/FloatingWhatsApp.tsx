import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildDefaultBookingWhatsAppUrl } from '../lib/config';

export const FloatingWhatsApp: React.FC = () => {
  return (
    <a
      href={buildDefaultBookingWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with AJ Decoration on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#25D366] px-4 py-3 text-white shadow-[0_10px_30px_-6px_rgba(37,211,102,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1FB958] focus:outline-none focus-visible:ring-4 focus-visible:ring-[#25D366]/40 sm:bottom-6 sm:right-6"
    >
      <MessageCircle className="h-5 w-5 fill-white/20 stroke-[2.2]" />
      <span className="hidden text-sm font-semibold tracking-wide sm:inline">
        WhatsApp
      </span>
    </a>
  );
};
