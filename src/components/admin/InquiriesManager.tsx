import React, { useMemo, useState } from 'react';
import { Calendar, MapPin, MessageCircle, Phone, Trash2 } from 'lucide-react';
import { buildWhatsAppUrl, formatEventDate } from '../../lib/config';
import { deleteInquiryAdmin, updateInquiryStatusAdmin } from '../../lib/dataService';
import { useToast } from '../../context/ToastContext';
import type { EventInquiry, InquiryStatus } from '../../types';
import { ConfirmModal } from '../ConfirmModal';

interface InquiriesManagerProps {
  inquiries: EventInquiry[];
  onRefresh: () => Promise<void>;
}

const STATUS_OPTIONS: InquiryStatus[] = ['new', 'contacted', 'booked', 'archived'];

function cleanPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export const InquiriesManager: React.FC<InquiriesManagerProps> = ({
  inquiries,
  onRefresh,
}) => {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<EventInquiry | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((i) => i.status === statusFilter);
  }, [inquiries, statusFilter]);

  const handleStatusChange = async (id: string, status: InquiryStatus) => {
    setBusyId(id);
    try {
      await updateInquiryStatusAdmin(id, status);
      await onRefresh();
      toast.success('Status updated', `Marked inquiry as ${status}.`);
    } catch (err) {
      toast.error('Update failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteInquiryAdmin(deleteTarget.id);
      await onRefresh();
      setDeleteTarget(null);
      toast.success('Inquiry deleted');
    } catch (err) {
      toast.error('Delete failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setDeleting(false);
    }
  };

  const buildCustomerWhatsAppReply = (inq: EventInquiry) => {
    const num = cleanPhoneForWhatsApp(inq.phone);
    const msg = `Hi ${inq.name}, thank you for contacting AJ Decoration (AJ Events) regarding your ${inq.event_type}${
      inq.event_date ? ` on ${formatEventDate(inq.event_date)}` : ''
    }. I'm Mohammed Afzal — I'd love to discuss stage designs and pricing for your event!`;
    if (num.length >= 10) {
      return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    }
    return buildWhatsAppUrl(msg);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[#111111]">
            Event Inquiries Inbox
          </h2>
          <p className="mt-1 text-xs text-[#6E6254]">
            Respond directly on WhatsApp or call leads with one tap.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['all', ...STATUS_OPTIONS] as const).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === key
                  ? 'border-[#D32F2F] bg-[#D32F2F] text-white'
                  : 'border-[#111111]/12 bg-white text-[#4A4640] hover:border-[#C9A24D]'
              }`}
            >
              {key === 'all' ? `All (${inquiries.length})` : key}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C9A24D]/35 bg-white px-6 py-14 text-center">
          <p className="font-serif text-lg text-[#111111]">No inquiries yet</p>
          <p className="mt-1 text-xs text-[#6E6254]">
            Booking requests from your Contact form will appear here immediately.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inq) => {
            const busy = busyId === inq.id;
            return (
              <article
                key={inq.id}
                className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 shadow-sm sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-serif text-lg font-semibold text-[#111111]">
                        {inq.name}
                      </h3>
                      <span className="rounded-full bg-[#F3E9D2] px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5E21]">
                        {inq.event_type}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#55524C]">
                      <a
                        href={`tel:${inq.phone}`}
                        className="inline-flex items-center gap-1 font-medium text-[#111111] hover:text-[#D32F2F]"
                      >
                        <Phone className="h-3.5 w-3.5 text-[#C9A24D]" />
                        {inq.phone}
                      </a>
                      {inq.event_date && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#C9A24D]" />
                          {formatEventDate(inq.event_date)}
                        </span>
                      )}
                      {inq.venue && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#C9A24D]" />
                          {inq.venue}
                        </span>
                      )}
                    </div>

                    {inq.message && (
                      <p className="mt-3 rounded-xl bg-[#FAF8F5] px-4 py-3 text-sm leading-relaxed text-[#3E3B36]">
                        {inq.message}
                      </p>
                    )}

                    <p className="mt-2.5 text-[11px] text-[#8A8277]">
                      Submitted {formatEventDate(inq.created_at)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-end">
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildCustomerWhatsAppReply(inq)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1FB958]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        Reply on WhatsApp
                      </a>
                      <a
                        href={`tel:${inq.phone}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#111111] transition hover:border-[#C9A24D]"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={inq.status}
                        disabled={busy}
                        onChange={(e) =>
                          handleStatusChange(inq.id, e.target.value as InquiryStatus)
                        }
                        aria-label={`Status for ${inq.name}`}
                        className="rounded-xl border border-[#111111]/15 bg-white px-3 py-1.5 text-xs font-semibold capitalize text-[#111111] focus:border-[#C9A24D] focus:outline-none disabled:opacity-50"
                      >
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleteTarget(inq)}
                        aria-label={`Delete inquiry from ${inq.name}`}
                        className="inline-flex items-center justify-center rounded-xl border border-[#D32F2F]/25 bg-white p-1.5 text-[#D32F2F] transition hover:bg-[#D32F2F] hover:text-white disabled:opacity-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this inquiry?"
        description={`Remove the booking inquiry from "${deleteTarget?.name ?? ''}" permanently?`}
        confirmLabel="Delete Inquiry"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
};
