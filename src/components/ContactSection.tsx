import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  UserCheck,
} from 'lucide-react';
import {
  buildDefaultBookingWhatsAppUrl,
  buildInquiryWhatsAppUrl,
  BUSINESS_INFO,
  EVENT_TYPE_OPTIONS,
} from '../lib/config';
import { submitPublicInquiry } from '../lib/dataService';
import { useToast } from '../context/ToastContext';

interface ContactSectionProps {
  selectedEventType: string | null;
}

interface SubmittedInquirySummary {
  name: string;
  phone: string;
  event_type: string;
  event_date: string | null;
  venue: string | null;
  message: string | null;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ selectedEventType }) => {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [eventType, setEventType] = useState<string>(EVENT_TYPE_OPTIONS[0]);
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState<SubmittedInquirySummary | null>(null);

  useEffect(() => {
    if (selectedEventType) {
      setEventType(selectedEventType);
    }
  }, [selectedEventType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      toast.error('Required fields missing', 'Please provide your name and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        phone: phone.trim(),
        event_type: eventType,
        event_date: eventDate || null,
        venue: venue.trim() || null,
        message: message.trim() || null,
      };

      const result = await submitPublicInquiry(payload);
      setLastSubmitted(payload);
      setName('');
      setPhone('');
      setEventDate('');
      setVenue('');
      setMessage('');

      toast.success(
        'Inquiry saved!',
        result.savedTo === 'supabase'
          ? 'Tap "Send details on WhatsApp" below for the fastest response.'
          : 'Saved locally in preview mode. Use WhatsApp below to reach Mohammed Afzal directly.'
      );
    } catch (err) {
      toast.error(
        'Could not save inquiry',
        err instanceof Error ? err.message : 'Please call or message us on WhatsApp directly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative bg-[#FAF8F5] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D32F2F]">
            <span className="h-px w-6 bg-[#C9A24D]" />
            Contact &amp; Booking
            <span className="h-px w-6 bg-[#C9A24D]" />
          </div>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
            Let’s Design Your Upcoming Event
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#55524C]">
            Share your event date and venue details—Mohammed Afzal will respond promptly
            with custom setup ideas and pricing.
          </p>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          {/* Left — Direct Contact Details */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#C9A24D]/35 bg-[#111111] p-7 text-[#FAF8F5] shadow-xl sm:p-9 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DFC37E]">
                Direct Contact
              </p>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-white">
                {BUSINESS_INFO.brandName}{' '}
                <span className="text-[#C9A24D]">({BUSINESS_INFO.altBrandName})</span>
              </h3>
              <p className="mt-2 text-sm text-[#D8D1C6]/80">
                {BUSINESS_INFO.category}
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A24D]/40 bg-[#C9A24D]/10 text-[#DFC37E]">
                    <UserCheck className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Owner &amp; Lead Decorator
                    </p>
                    <p className="mt-0.5 text-base font-medium text-white">
                      {BUSINESS_INFO.ownerName}
                    </p>
                  </div>
                </div>

                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="group flex items-start gap-3.5 transition hover:opacity-90"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A24D]/40 bg-[#C9A24D]/10 text-[#DFC37E] transition group-hover:bg-[#D32F2F] group-hover:text-white group-hover:border-[#D32F2F]">
                    <Phone className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Phone / Call
                    </p>
                    <p className="mt-0.5 text-base font-medium text-white underline-offset-4 group-hover:underline">
                      {BUSINESS_INFO.phoneDisplay}
                    </p>
                  </div>
                </a>

                <a
                  href={BUSINESS_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3.5 transition hover:opacity-90"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A24D]/40 bg-[#C9A24D]/10 text-[#DFC37E] transition group-hover:bg-[#D32F2F] group-hover:text-white group-hover:border-[#D32F2F]">
                    <Instagram className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Instagram Portfolio
                    </p>
                    <p className="mt-0.5 text-base font-medium text-white underline-offset-4 group-hover:underline">
                      {BUSINESS_INFO.instagramHandle}
                    </p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A24D]/40 bg-[#C9A24D]/10 text-[#DFC37E]">
                    <MapPin className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Service Area
                    </p>
                    <p className="mt-0.5 text-sm text-[#E5DFD5]">
                      {BUSINESS_INFO.serviceArea}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C9A24D]/40 bg-[#C9A24D]/10 text-[#DFC37E]">
                    <Clock className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C9A24D]">
                      Working Hours
                    </p>
                    <p className="mt-0.5 text-sm text-[#E5DFD5]">
                      {BUSINESS_INFO.workingHours}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-9 grid gap-3 sm:grid-cols-2">
              <a
                href={buildDefaultBookingWhatsAppUrl(eventType)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1FB958]"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#C9A24D]/50 px-5 py-3 text-sm font-semibold text-[#DFC37E] transition hover:bg-[#C9A24D]/15"
              >
                <Phone className="h-4 w-4" />
                Call Now
              </a>
            </div>
          </div>

          {/* Right — Event Inquiry Form */}
          <div className="rounded-3xl border border-[#C9A24D]/30 bg-white p-7 shadow-lg sm:p-9 lg:col-span-7">
            <h3 className="font-serif text-2xl font-semibold text-[#111111]">
              Event Inquiry Form
            </h3>
            <p className="mt-1.5 text-sm text-[#55524C]">
              Fill out your event details to save your booking request and send it
              directly on WhatsApp.
            </p>

            {lastSubmitted && (
              <div className="mt-6 rounded-2xl border border-emerald-600/25 bg-emerald-50/80 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-emerald-950">
                      Inquiry received for {lastSubmitted.event_type}!
                    </p>
                    <p className="mt-1 text-xs text-emerald-900/80">
                      For instant confirmation, tap below to send these exact details to
                      Mohammed Afzal on WhatsApp.
                    </p>
                    <a
                      href={buildInquiryWhatsAppUrl(lastSubmitted)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#1FB958]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      Send details on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inq-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Your Name <span className="text-[#D32F2F]">*</span>
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="inq-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Phone Number <span className="text-[#D32F2F]">*</span>
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 XXXXX XXXXX"
                    className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inq-event-type"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Event Type
                  </label>
                  <select
                    id="inq-event-type"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                  >
                    {EVENT_TYPE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="inq-date"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Event Date
                  </label>
                  <input
                    id="inq-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="inq-venue"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                >
                  Venue / Location
                </label>
                <input
                  id="inq-venue"
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Hall name, town, or area"
                  className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                />
              </div>

              <div>
                <label
                  htmlFor="inq-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                >
                  Message &amp; Theme Ideas
                </label>
                <textarea
                  id="inq-message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Preferred colors, floral ring style, lighting, guest count, or budget range…"
                  className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                />
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D32F2F] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B71C1C] disabled:opacity-60"
                >
                  {submitting ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>{submitting ? 'Sending Inquiry…' : 'Submit Inquiry'}</span>
                </button>

                <span className="text-xs text-[#6E6254]">
                  You’ll also get a pre-filled WhatsApp handoff right after saving.
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
