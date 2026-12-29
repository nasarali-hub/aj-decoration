import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  RefreshCw,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { AdminOverview } from '../components/admin/AdminOverview';
import { PhotoManager } from '../components/admin/PhotoManager';
import { ReviewsManager } from '../components/admin/ReviewsManager';
import { InquiriesManager } from '../components/admin/InquiriesManager';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  fetchAllInquiriesAdmin,
  fetchAllPhotosAdmin,
  fetchAllReviewsAdmin,
} from '../lib/dataService';
import type { CustomerReview, EventInquiry, EventPhoto } from '../types';

type AdminTab = 'overview' | 'photos' | 'reviews' | 'inquiries';

export const AdminDashboardPage: React.FC = () => {
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [inquiries, setInquiries] = useState<EventInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAll = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [p, r, i] = await Promise.all([
        fetchAllPhotosAdmin(),
        fetchAllReviewsAdmin(),
        fetchAllInquiriesAdmin(),
      ]);
      setPhotos(p);
      setReviews(r);
      setInquiries(i);
    } catch (err) {
      toast.error(
        'Failed to load dashboard data',
        err instanceof Error ? err.message : 'Check your Supabase tables & RLS policies.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSignOut = async () => {
    await signOut();
    toast.info('Signed out', 'See you next time!');
    navigate('/admin/login', { replace: true });
  };

  const pendingReviewsCount = reviews.filter((r) => !r.is_approved).length;
  const newInquiriesCount = inquiries.filter((i) => i.status === 'new').length;

  const tabs: Array<{
    id: AdminTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'photos', label: 'Photos', icon: ImageIcon, badge: photos.length },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: MessageSquare,
      badge: pendingReviewsCount || undefined,
    },
    {
      id: 'inquiries',
      label: 'Inquiries',
      icon: Inbox,
      badge: newInquiriesCount || undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4EFE7] text-[#111111]">
      {/* Sticky Admin Header */}
      <header className="sticky top-0 z-40 border-b border-[#C9A24D]/30 bg-[#111111] text-[#FAF8F5] shadow-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link to="/admin" aria-label="AJ Decoration Admin">
              <BrandLogo variant="light" compact />
            </Link>
            <div className="min-w-0">
              <p className="font-serif text-base font-semibold leading-none text-white">
                Admin <span className="text-[#DFC37E]">Dashboard</span>
              </p>
              <p className="mt-0.5 hidden truncate text-[11px] text-[#C8C0B4] sm:block">
                {user?.email || 'Administrator'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              aria-label="Refresh dashboard data"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#DFC37E] transition hover:bg-white/15 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>

            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-[#E5DFD5] transition hover:bg-white/15 sm:inline-flex"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Site
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#D32F2F] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#B71C1C]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile-friendly scrollable tab bar */}
        <div className="border-t border-white/10 bg-[#181614]">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-[#D32F2F] text-white shadow-sm'
                      : 'text-[#D8D1C6] hover:bg-white/8 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : tab.id === 'inquiries' || tab.id === 'reviews'
                          ? 'bg-[#C9A24D] text-[#111111]'
                          : 'bg-white/10 text-[#DFC37E]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-9 lg:px-8">
        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-2xl border border-[#C9A24D]/20 bg-white/70"
              />
            ))}
          </div>
        ) : activeTab === 'overview' ? (
          <AdminOverview
            photos={photos}
            reviews={reviews}
            inquiries={inquiries}
            onNavigateTab={setActiveTab}
          />
        ) : activeTab === 'photos' ? (
          <PhotoManager photos={photos} onRefresh={() => loadAll()} />
        ) : activeTab === 'reviews' ? (
          <ReviewsManager reviews={reviews} onRefresh={() => loadAll()} />
        ) : (
          <InquiriesManager inquiries={inquiries} onRefresh={() => loadAll()} />
        )}
      </main>
    </div>
  );
};
