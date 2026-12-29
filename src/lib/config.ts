import type { EventCategory } from '../types';

export const BUSINESS_INFO = {
  brandName: 'AJ Decoration',
  altBrandName: 'AJ Events',
  tagline: 'Elegant Set Decoration & Event Management',
  ownerName: 'Mohammed Afzal',
  category: 'Set Decorator & Event Management',
  phoneDisplay: '+91 79047 40904',
  phoneHref: 'tel:+917904740904',
  whatsappNumber: '917904740904',
  whatsappBaseUrl: 'https://wa.me/917904740904',
  instagramHandle: '@aj_events_vpm',
  instagramUrl: 'https://instagram.com/aj_events_vpm',
  serviceArea:
    import.meta.env.VITE_SERVICE_AREA ||
    'Villupuram & Surrounding Areas',
  workingHours:
    import.meta.env.VITE_WORKING_HOURS ||
    'Open Daily, 9:00 AM – 9:00 PM',
} as const;

export const EVENT_CATEGORIES: EventCategory[] = [
  'Wedding',
  'Birthday',
  'Baby Shower',
  'Other',
];

export const GALLERY_TABS: Array<{ label: string; value: 'All' | EventCategory }> = [
  { label: 'All', value: 'All' },
  { label: 'Weddings', value: 'Wedding' },
  { label: 'Birthdays', value: 'Birthday' },
  { label: 'Baby Showers', value: 'Baby Shower' },
];

export const EVENT_TYPE_OPTIONS = [
  'Wedding Stage & Reception',
  'Birthday Party',
  'Baby Shower & Naming Ceremony',
  'Engagement / Reception',
  'Custom Event Setup',
] as const;

export function buildWhatsAppUrl(message: string): string {
  return `${BUSINESS_INFO.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildDefaultBookingWhatsAppUrl(eventType?: string): string {
  const typeText = eventType ? ` for a ${eventType}` : '';
  const msg = `Hi Mohammed Afzal, I found AJ Decoration (AJ Events) and would like to enquire about event decoration${typeText}. Please share availability and package details.`;
  return buildWhatsAppUrl(msg);
}

export function buildInquiryWhatsAppUrl(data: {
  name: string;
  phone: string;
  event_type: string;
  event_date?: string | null;
  venue?: string | null;
  message?: string | null;
}): string {
  const lines = [
    `Hello AJ Decoration (AJ Events),`,
    ``,
    `I would like to enquire about an event setup:`,
    `• Name: ${data.name}`,
    `• Phone: ${data.phone}`,
    `• Event Type: ${data.event_type}`,
    data.event_date ? `• Event Date: ${data.event_date}` : null,
    data.venue ? `• Venue / Location: ${data.venue}` : null,
    data.message ? `• Details: ${data.message}` : null,
  ].filter(Boolean);

  return buildWhatsAppUrl(lines.join('\n'));
}

export function formatEventDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '';
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function categoryBadgeLabel(category: EventCategory): string {
  if (category === 'Other') return 'Custom Setup';
  return category;
}
