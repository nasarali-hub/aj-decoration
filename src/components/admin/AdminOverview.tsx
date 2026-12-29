import React from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Inbox,
  MessageSquare,
  Star,
} from 'lucide-react';
import type { CustomerReview, EventInquiry, EventPhoto } from '../../types';
import { formatEventDate } from '../../lib/config';

interface AdminOverviewProps {
  photos: EventPhoto[];
  reviews: CustomerReview[];
  inquiries: EventInquiry[];
  onNavigateTab: (tab: 'overview' | 'photos' | 'reviews' | 'inquiries') => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  photos,
  reviews,
  inquiries,
  onNavigateTab,
}) => {
  const publishedPhotos = photos.filter((p) => p.is_published).length;
  const hiddenPhotos = photos.length - publishedPhotos;
  const categoryBreakdown = [
    { label: 'Wedding', count: photos.filter((p) => p.category === 'Wedding').length },
    { label: 'Birthday', count: photos.filter((p) => p.category === 'Birthday').length },
    {
      label: 'Baby Shower',
      count: photos.filter((p) => p.category === 'Baby Shower').length,
    },
    { label: 'Other / Custom', count: photos.filter((p) => p.category === 'Other').length },
  ];

  const approvedReviews = reviews.filter((r) => r.is_approved).length;
  const pendingReviews = reviews.length - approvedReviews;
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;
  const featuredPhoto = photos.find((p) => p.is_featured);

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigateTab('photos')}
          className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 text-left shadow-sm transition hover:border-[#C9A24D]/60"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6254]">
              Total Photos
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#D32F2F]">
              <ImageIcon className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-[#111111]">{photos.length}</p>
          <p className="mt-1 text-xs text-[#6E6254]">
            {publishedPhotos} published · {hiddenPhotos} hidden
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('photos')}
          className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 text-left shadow-sm transition hover:border-[#C9A24D]/60"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6254]">
              Hero Spotlight
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F3E9D2]/60 text-[#9C7829]">
              <Star className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 truncate font-serif text-lg font-semibold text-[#111111]">
            {featuredPhoto ? featuredPhoto.title : 'Default Hero'}
          </p>
          <p className="mt-1 text-xs text-[#6E6254]">
            {featuredPhoto ? featuredPhoto.category : 'Star any photo to feature it'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('reviews')}
          className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 text-left shadow-sm transition hover:border-[#C9A24D]/60"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6254]">
              Customer Reviews
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#C9A24D]">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-[#111111]">
            {reviews.length}
          </p>
          <p className="mt-1 text-xs text-[#6E6254]">
            <span className="font-semibold text-amber-700">{pendingReviews} pending</span> ·{' '}
            {approvedReviews} approved
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('inquiries')}
          className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 text-left shadow-sm transition hover:border-[#C9A24D]/60"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6254]">
              Event Inquiries
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D32F2F]/10 text-[#D32F2F]">
              <Inbox className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-bold text-[#111111]">
            {inquiries.length}
          </p>
          <p className="mt-1 text-xs text-[#6E6254]">
            <span className="font-semibold text-[#D32F2F]">{newInquiries} new</span> awaiting
            reply
          </p>
        </button>
      </div>

      {/* Category Breakdown + Quick Upload Action */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#C9A24D]/25 bg-white p-6 shadow-sm lg:col-span-6">
          <h3 className="font-serif text-lg font-semibold text-[#111111]">
            Photos by Category
          </h3>
          <div className="mt-5 space-y-3.5">
            {categoryBreakdown.map((item) => {
              const pct = photos.length > 0 ? Math.round((item.count / photos.length) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span className="text-[#3E3B36]">{item.label}</span>
                    <span className="tabular-nums text-[#6E6254]">
                      {item.count} {item.count === 1 ? 'photo' : 'photos'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F4EFE7]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#D32F2F] to-[#C9A24D] transition-all"
                      style={{ width: `${Math.max(pct, item.count > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#C9A24D]/30 bg-[#111111] p-6 text-[#FAF8F5] shadow-sm lg:col-span-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DFC37E]">
              Quick Actions
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold">
              Just finished an event setup?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#D8D1C6]/80">
              Upload new stage photos directly from your phone gallery or camera. Photos
              are automatically resized and compressed for fast mobile loading.
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigateTab('photos')}
              className="inline-flex items-center gap-2 rounded-full bg-[#D32F2F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B71C1C]"
            >
              <Camera className="h-4 w-4" />
              Upload Photos
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="inline-flex items-center gap-2 rounded-full border border-[#C9A24D]/50 px-5 py-2.5 text-sm font-semibold text-[#DFC37E] transition hover:bg-[#C9A24D]/15"
            >
              <Inbox className="h-4 w-4" />
              View Inquiries
            </button>
          </div>
        </div>
      </div>

      {/* Recent Inquiries & Reviews Preview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#C9A24D]/25 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-[#111111]">
              Recent Inquiries
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('inquiries')}
              className="text-xs font-semibold text-[#D32F2F] hover:underline"
            >
              View all
            </button>
          </div>
          {inquiries.length === 0 ? (
            <p className="mt-6 text-sm text-[#6E6254]">No event inquiries yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#111111]/8">
              {inquiries.slice(0, 4).map((inq) => (
                <li key={inq.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111111]">
                      {inq.name}
                    </p>
                    <p className="text-xs text-[#6E6254]">
                      {inq.event_type}
                      {inq.event_date ? ` · ${formatEventDate(inq.event_date)}` : ''}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      inq.status === 'new'
                        ? 'bg-[#D32F2F]/10 text-[#D32F2F]'
                        : inq.status === 'booked'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#F4EFE7] text-[#6E6254]'
                    }`}
                  >
                    {inq.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-[#C9A24D]/25 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-semibold text-[#111111]">
              Recent Feedback
            </h3>
            <button
              type="button"
              onClick={() => onNavigateTab('reviews')}
              className="text-xs font-semibold text-[#D32F2F] hover:underline"
            >
              Moderate
            </button>
          </div>
          {reviews.length === 0 ? (
            <p className="mt-6 text-sm text-[#6E6254]">No customer reviews submitted yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-[#111111]/8">
              {reviews.slice(0, 4).map((rev) => (
                <li key={rev.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#111111]">
                      {rev.customer_name}{' '}
                      <span className="font-normal text-[#C9A24D]">
                        ({rev.rating}★)
                      </span>
                    </p>
                    <p className="line-clamp-1 text-xs text-[#6E6254]">{rev.message}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      rev.is_approved
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {rev.is_approved ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {rev.is_approved ? 'Live' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
