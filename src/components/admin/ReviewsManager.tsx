import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, EyeOff, Trash2 } from 'lucide-react';
import { formatEventDate } from '../../lib/config';
import { deleteReviewAdmin, setReviewApprovalAdmin } from '../../lib/dataService';
import { useToast } from '../../context/ToastContext';
import type { CustomerReview } from '../../types';
import { StarRating } from '../StarRating';
import { ConfirmModal } from '../ConfirmModal';

interface ReviewsManagerProps {
  reviews: CustomerReview[];
  onRefresh: () => Promise<void>;
}

export const ReviewsManager: React.FC<ReviewsManagerProps> = ({ reviews, onRefresh }) => {
  const { toast } = useToast();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomerReview | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'pending') return reviews.filter((r) => !r.is_approved);
    if (filter === 'approved') return reviews.filter((r) => r.is_approved);
    return reviews;
  }, [reviews, filter]);

  const handleToggleApproval = async (review: CustomerReview) => {
    setBusyId(review.id);
    try {
      await setReviewApprovalAdmin(review.id, !review.is_approved);
      await onRefresh();
      toast.success(
        review.is_approved ? 'Review hidden' : 'Review approved!',
        review.is_approved
          ? 'No longer displayed on the public page.'
          : 'Now visible in the Customer Feedback section.'
      );
    } catch (err) {
      toast.error('Action failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteReviewAdmin(deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
      toast.success('Review deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            Reviews Moderation
          </h2>
          <p className="mt-1 text-xs text-[#6E6254]">
            Approve authentic customer feedback before it appears publicly.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: `All (${reviews.length})` },
              {
                key: 'pending',
                label: `Pending (${reviews.filter((r) => !r.is_approved).length})`,
              },
              {
                key: 'approved',
                label: `Approved (${reviews.filter((r) => r.is_approved).length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                filter === item.key
                  ? 'border-[#D32F2F] bg-[#D32F2F] text-white'
                  : 'border-[#111111]/12 bg-white text-[#4A4640] hover:border-[#C9A24D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9A24D]/35 bg-white px-6 py-14 text-center">
          <p className="font-serif text-lg text-[#111111]">No reviews in this queue</p>
          <p className="mt-1 text-xs text-[#6E6254]">
            Customer reviews submitted from your public site appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((review) => {
            const busy = busyId === review.id;
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-lg font-semibold text-[#111111]">
                        {review.customer_name}
                      </h3>
                      <StarRating value={review.rating} size="sm" />
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                          review.is_approved
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {review.is_approved ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {review.is_approved ? 'Approved' : 'Pending'}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E6254]">
                      <span className="font-medium text-[#D32F2F]">
                        {review.event_type}
                      </span>
                      {review.event_date && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-[#C9A24D]" />
                          {formatEventDate(review.event_date)}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[#3E3B36]">
                      “{review.message}”
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleApproval(review)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                        review.is_approved
                          ? 'border border-[#111111]/15 bg-[#FAF8F5] text-[#111111] hover:bg-[#F3E9D2]'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {review.is_approved ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Hide
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setDeleteTarget(review)}
                      aria-label={`Delete review from ${review.customer_name}`}
                      className="inline-flex items-center justify-center rounded-xl border border-[#D32F2F]/25 bg-white p-2 text-[#D32F2F] transition hover:bg-[#D32F2F] hover:text-white disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this review?"
        description={`Remove the review submitted by "${deleteTarget?.customer_name ?? ''}" permanently?`}
        confirmLabel="Delete Review"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};
