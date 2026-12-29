import React, { useMemo, useState } from 'react';
import { Calendar, MessageSquareQuote, Send } from 'lucide-react';
import { EVENT_TYPE_OPTIONS, formatEventDate } from '../lib/config';
import { submitPublicReview } from '../lib/dataService';
import { useToast } from '../context/ToastContext';
import type { CustomerReview } from '../types';
import { StarRating } from './StarRating';

interface FeedbackSectionProps {
  reviews: CustomerReview[];
  loading: boolean;
  source: 'supabase' | 'demo';
}

export const FeedbackSection: React.FC<FeedbackSectionProps> = ({
  reviews,
  loading,
  source,
}) => {
  const { toast } = useToast();
  const [customerName, setCustomerName] = useState('');
  const [eventType, setEventType] = useState<string>(EVENT_TYPE_OPTIONS[0]);
  const [rating, setRating] = useState<number>(5);
  const [message, setMessage] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const summary = useMemo(() => {
    if (reviews.length === 0) {
      return { average: 0, count: 0 };
    }
    const total = reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0);
    return {
      average: total / reviews.length,
      count: reviews.length,
    };
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !message.trim()) {
      toast.error('Missing details', 'Please enter your name and feedback message.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitPublicReview({
        customer_name: customerName,
        event_type: eventType,
        rating,
        message,
        event_date: eventDate || null,
      });

      setCustomerName('');
      setMessage('');
      setEventDate('');
      setRating(5);
      setSubmittedNotice(true);

      toast.success(
        'Thank you for your feedback!',
        result.savedTo === 'supabase'
          ? 'Your review has been submitted and is pending admin approval.'
          : 'Saved locally in preview mode. Connect Supabase to moderate reviews in Admin.'
      );
    } catch (err) {
      toast.error(
        'Could not submit review',
        err instanceof Error ? err.message : 'Please try again shortly.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="feedback" className="relative bg-[#F4EFE7] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header & Rating Summary */}
        <div className="flex flex-col items-start justify-between gap-6 border-b border-[#C9A24D]/30 pb-10 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D32F2F]">
              <span className="h-px w-6 bg-[#C9A24D]" />
              Customer Feedback
            </div>
            <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
              Words From Happy Celebrations
            </h2>
            <p className="mt-3 text-base text-[#55524C]">
              Client reviews submitted through this form are reviewed by AJ Decoration
              before appearing publicly.
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-[#C9A24D]/35 bg-white px-6 py-4 shadow-sm">
            <div>
              <p className="font-serif text-3xl font-bold leading-none text-[#111111]">
                {summary.count > 0 ? summary.average.toFixed(1) : '—'}
              </p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[#6E6254]">
                {source === 'demo' ? 'Sample Avg' : 'Overall Rating'}
              </p>
            </div>
            <div className="h-10 w-px bg-[#C9A24D]/25" />
            <div>
              <StarRating value={summary.average} size="md" />
              <p className="mt-1 text-xs text-[#55524C]">
                {summary.count} {source === 'demo' ? 'sample demo' : ''}{' '}
                {summary.count === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>
        </div>

        {/* Notice if showing editable demo samples */}
        {!loading && source === 'demo' && (
          <div className="mt-6 rounded-xl border border-[#C9A24D]/40 bg-[#FAF8F5] px-4 py-3 text-xs leading-relaxed text-[#6B5B3B]">
            <strong className="font-semibold text-[#111111]">Editable Demo Samples:</strong>{' '}
            The starter entries below are placeholder examples to preview the layout. Approve
            real client submissions from <span className="font-semibold">/admin</span> to
            replace them automatically.
          </div>
        )}

        {/* Testimonial Cards */}
        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-52 animate-pulse rounded-2xl border border-[#C9A24D]/20 bg-white/70"
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="relative flex flex-col rounded-2xl border border-[#C9A24D]/25 bg-white p-6 luxury-card-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <StarRating value={review.rating} size="sm" />
                  {review.is_demo && (
                    <span className="shrink-0 rounded-full border border-[#C9A24D]/45 bg-[#F3E9D2]/60 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7A5E21]">
                      Sample Demo
                    </span>
                  )}
                </div>

                <MessageSquareQuote className="mt-4 h-5 w-5 text-[#C9A24D]/60" />

                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#3E3B36]">
                  “{review.message}”
                </p>

                <div className="mt-5 border-t border-[#111111]/8 pt-4">
                  <p className="font-serif text-base font-semibold text-[#111111]">
                    {review.customer_name}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6254]">
                    <span className="font-medium text-[#D32F2F]">{review.event_type}</span>
                    {review.event_date && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-[#C9A24D]" />
                        {formatEventDate(review.event_date)}
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Leave Your Feedback Form */}
        <div className="mt-14 overflow-hidden rounded-3xl border border-[#C9A24D]/35 bg-white shadow-lg">
          <div className="grid lg:grid-cols-12">
            <div className="bg-[#111111] p-7 text-[#FAF8F5] sm:p-10 lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DFC37E]">
                Share Your Experience
              </p>
              <h3 className="mt-3 font-serif text-2xl font-semibold sm:text-3xl">
                Leave Your Feedback
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#D8D1C6]/85">
                Did AJ Decoration style your wedding stage, birthday, or baby shower? We’d
                love to hear how your celebration felt.
              </p>
              <div className="mt-8 space-y-3 border-t border-[#C9A24D]/25 pt-6 text-xs text-[#DFC37E]/90">
                <p>• Choose your rating from 1 to 5 gold stars</p>
                <p>• Reviews are moderated before publishing</p>
                <p>• Helps future families book with confidence</p>
              </div>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 p-7 sm:p-10 lg:col-span-7"
            >
              {submittedNotice && (
                <div className="rounded-xl border border-emerald-600/25 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                  Thank you! Your feedback has been received and awaits admin approval.
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="review-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Full Name <span className="text-[#D32F2F]">*</span>
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Arjun & Kavya"
                    className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-event-type"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Event Type
                  </label>
                  <select
                    id="review-event-type"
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
              </div>

              <div className="grid items-end gap-5 sm:grid-cols-2">
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]">
                    Your Rating <span className="text-[#D32F2F]">*</span>
                  </span>
                  <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3 py-1.5">
                    <StarRating
                      value={rating}
                      size="lg"
                      interactive
                      onChange={setRating}
                    />
                    <span className="text-xs font-semibold text-[#6B5B3B]">
                      {rating}/5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-date"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                  >
                    Event Date (Optional)
                  </label>
                  <input
                    id="review-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
                >
                  Your Feedback <span className="text-[#D32F2F]">*</span>
                </label>
                <textarea
                  id="review-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you liked about the decoration, lighting, or service…"
                  className="mt-2 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-3 text-sm text-[#111111] placeholder:text-[#9C9488] focus:border-[#C9A24D] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9A24D]/25"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#D32F2F] disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{submitting ? 'Submitting…' : 'Submit Feedback'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
