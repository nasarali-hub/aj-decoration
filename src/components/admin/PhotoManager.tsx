import React, { useMemo, useRef, useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Pencil,
  Search,
  Star,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  categoryBadgeLabel,
  EVENT_CATEGORIES,
  formatEventDate,
} from '../../lib/config';
import {
  deletePhotoAdmin,
  updatePhotoAdmin,
  uploadAndCreatePhoto,
} from '../../lib/dataService';
import {
  compressImageFile,
  formatBytes,
  type CompressedImageResult,
} from '../../lib/imageCompress';
import { useToast } from '../../context/ToastContext';
import type { EventCategory, EventPhoto } from '../../types';
import { ConfirmModal } from '../ConfirmModal';

interface PhotoManagerProps {
  photos: EventPhoto[];
  onRefresh: () => Promise<void>;
}

interface PendingUploadItem {
  id: string;
  compressed: CompressedImageResult;
  title: string;
}

export const PhotoManager: React.FC<PhotoManagerProps> = ({ photos, onRefresh }) => {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Upload queue & metadata
  const [dragging, setDragging] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingItems, setPendingItems] = useState<PendingUploadItem[]>([]);
  const [category, setCategory] = useState<EventCategory>('Wedding');
  const [eventDate, setEventDate] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);

  // Filter / search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<'All' | EventCategory>('All');
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'hidden'>('all');

  // Edit modal
  const [editingPhoto, setEditingPhoto] = useState<EventPhoto | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState<EventCategory>('Wedding');
  const [editEventDate, setEditEventDate] = useState('');
  const [editFeatured, setEditFeatured] = useState(false);
  const [editPublished, setEditPublished] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete modal
  const [photoToDelete, setPhotoToDelete] = useState<EventPhoto | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyPhotoId, setBusyPhotoId] = useState<string | null>(null);

  const filteredPhotos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return photos.filter((photo) => {
      if (filterCategory !== 'All' && photo.category !== filterCategory) return false;
      if (filterStatus === 'published' && !photo.is_published) return false;
      if (filterStatus === 'hidden' && photo.is_published) return false;
      if (q && !photo.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [photos, searchQuery, filterCategory, filterStatus]);

  const handleFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const imageFiles = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      toast.error('Unsupported file', 'Please select image files (JPG, PNG, WebP, HEIC).');
      return;
    }

    setCompressing(true);
    try {
      const processed: PendingUploadItem[] = [];
      for (const file of imageFiles) {
        const compressed = await compressImageFile(file);
        const cleanTitle = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[-_]+/g, ' ')
          .replace(/\b\w/g, (ch) => ch.toUpperCase())
          .trim();

        processed.push({
          id: `pending-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          compressed,
          title: cleanTitle || `${category} Decoration`,
        });
      }

      setPendingItems((prev) => [...prev, ...processed]);
      toast.info(
        `Optimized ${processed.length} photo${processed.length > 1 ? 's' : ''}`,
        'Review titles and tap Publish to add them to the live gallery.'
      );
    } catch (err) {
      toast.error(
        'Image optimization failed',
        err instanceof Error ? err.message : 'Please try a different image file.'
      );
    } finally {
      setCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removePendingItem = (id: string) => {
    setPendingItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.compressed.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearPendingQueue = () => {
    pendingItems.forEach((item) => URL.revokeObjectURL(item.compressed.previewUrl));
    setPendingItems([]);
  };

  const handlePublishUploads = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pendingItems.length === 0) {
      toast.error('No photos selected', 'Choose one or more photos to upload first.');
      return;
    }

    setUploading(true);
    let successCount = 0;

    try {
      for (let i = 0; i < pendingItems.length; i += 1) {
        const item = pendingItems[i];
        await uploadAndCreatePhoto({
          title: item.title,
          category,
          event_date: eventDate || null,
          // Only mark the first photo as featured when uploading a batch
          is_featured: isFeatured && i === 0,
          is_published: isPublished,
          file: item.compressed.blob,
          fileName: item.compressed.fileName,
          mimeType: item.compressed.mimeType,
        });
        successCount += 1;
      }

      clearPendingQueue();
      setEventDate('');
      setIsFeatured(false);
      await onRefresh();

      toast.success(
        `Published ${successCount} photo${successCount > 1 ? 's' : ''}!`,
        'They are now live in your gallery.'
      );
    } catch (err) {
      toast.error(
        'Upload error',
        err instanceof Error ? err.message : 'Check your Supabase storage configuration.'
      );
    } finally {
      setUploading(false);
    }
  };

  const openEditModal = (photo: EventPhoto) => {
    setEditingPhoto(photo);
    setEditTitle(photo.title);
    setEditCategory(photo.category);
    setEditEventDate(photo.event_date || '');
    setEditFeatured(photo.is_featured);
    setEditPublished(photo.is_published);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPhoto) return;

    setSavingEdit(true);
    try {
      await updatePhotoAdmin(editingPhoto.id, {
        title: editTitle.trim() || editingPhoto.title,
        category: editCategory,
        event_date: editEventDate || null,
        is_featured: editFeatured,
        is_published: editPublished,
      });
      await onRefresh();
      setEditingPhoto(null);
      toast.success('Photo updated', 'Changes are reflected immediately on the site.');
    } catch (err) {
      toast.error(
        'Update failed',
        err instanceof Error ? err.message : 'Could not save changes.'
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleTogglePublished = async (photo: EventPhoto) => {
    setBusyPhotoId(photo.id);
    try {
      await updatePhotoAdmin(photo.id, { is_published: !photo.is_published });
      await onRefresh();
      toast.success(
        photo.is_published ? 'Photo hidden' : 'Photo published',
        photo.is_published
          ? 'Hidden from the public gallery.'
          : 'Visible to visitors again.'
      );
    } catch (err) {
      toast.error('Action failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleSetFeatured = async (photo: EventPhoto) => {
    setBusyPhotoId(photo.id);
    try {
      await updatePhotoAdmin(photo.id, {
        is_featured: !photo.is_featured,
        is_published: true,
      });
      await onRefresh();
      toast.success(
        photo.is_featured ? 'Hero spotlight removed' : 'Set as Hero banner!',
        photo.is_featured
          ? 'Hero will revert to the default stage banner.'
          : 'This photo now powers the homepage Hero section.'
      );
    } catch (err) {
      toast.error('Action failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setBusyPhotoId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!photoToDelete) return;
    setDeleting(true);
    try {
      await deletePhotoAdmin(photoToDelete);
      await onRefresh();
      setPhotoToDelete(null);
      toast.success('Photo deleted', 'Removed from both the database and storage bucket.');
    } catch (err) {
      toast.error(
        'Delete failed',
        err instanceof Error ? err.message : 'Could not delete photo.'
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Upload Card */}
      <form
        onSubmit={handlePublishUploads}
        className="rounded-2xl border border-[#C9A24D]/30 bg-white p-5 shadow-sm sm:p-7"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#111111]">
              Upload New Event Photos
            </h2>
            <p className="mt-1 text-xs text-[#6E6254]">
              Automatically resized to max 1600px (WebP/JPEG) before upload for fast mobile
              loading.
            </p>
          </div>
          {pendingItems.length > 0 && (
            <button
              type="button"
              onClick={clearPendingQueue}
              className="self-start text-xs font-semibold text-[#D32F2F] hover:underline sm:self-auto"
            >
              Clear selected ({pendingItems.length})
            </button>
          )}
        </div>

        {/* Dropzone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFilesSelected(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
            dragging
              ? 'border-[#D32F2F] bg-[#D32F2F]/5'
              : 'border-[#C9A24D]/45 bg-[#FAF8F5] hover:border-[#C9A24D] hover:bg-[#F3E9D2]/30'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => handleFilesSelected(e.target.files)}
            className="hidden"
          />

          {compressing ? (
            <>
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#C9A24D]/30 border-t-[#D32F2F]" />
              <p className="mt-3 text-sm font-semibold text-[#111111]">
                Optimizing photos for web…
              </p>
            </>
          ) : (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111111] text-[#DFC37E] shadow-sm">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-[#111111]">
                Tap to choose from gallery / camera, or drag &amp; drop photos here
              </p>
              <p className="mt-1 text-xs text-[#6E6254]">
                Supports multiple photos at once (JPG, PNG, WebP)
              </p>
            </>
          )}
        </div>

        {/* Live Previews Queue */}
        {pendingItems.length > 0 && (
          <div className="mt-6 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6E6254]">
              Ready to Publish ({pendingItems.length})
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pendingItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-[#C9A24D]/30 bg-[#FAF8F5]"
                >
                  <div className="relative aspect-[4/3] bg-[#1C1A18]">
                    <img
                      src={item.compressed.previewUrl}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePendingItem(item.id)}
                      aria-label="Remove photo from upload queue"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-[#111111]/80 text-white hover:bg-[#D32F2F]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <span className="absolute bottom-2 left-2 rounded-md bg-[#111111]/80 px-2 py-0.5 text-[10px] font-medium text-[#DFC37E]">
                      {formatBytes(item.compressed.originalSize)} →{' '}
                      {formatBytes(item.compressed.compressedSize)}
                    </span>
                  </div>
                  <div className="p-3">
                    <label className="sr-only" htmlFor={`pending-title-${item.id}`}>
                      Photo title {idx + 1}
                    </label>
                    <input
                      id={`pending-title-${item.id}`}
                      type="text"
                      value={item.title}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPendingItems((prev) =>
                          prev.map((p) => (p.id === item.id ? { ...p, title: val } : p))
                        );
                      }}
                      placeholder="Photo title / caption"
                      className="w-full rounded-lg border border-[#111111]/15 bg-white px-3 py-2 text-xs text-[#111111] focus:border-[#C9A24D] focus:outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Batch Metadata Controls */}
        <div className="mt-6 grid gap-4 border-t border-[#111111]/8 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="upload-category"
              className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
            >
              Category
            </label>
            <select
              id="upload-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory)}
              className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#C9A24D] focus:bg-white focus:outline-none"
            >
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryBadgeLabel(cat)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="upload-date"
              className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]"
            >
              Event Date (Optional)
            </label>
            <input
              id="upload-date"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#C9A24D] focus:bg-white focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-[#111111]/12 bg-[#FAF8F5] px-3.5 py-2.5">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#D32F2F]"
            />
            <span className="text-xs font-medium text-[#111111]">
              Feature on Hero banner
            </span>
          </label>

          <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl border border-[#111111]/12 bg-[#FAF8F5] px-3.5 py-2.5">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="h-4 w-4 accent-[#D32F2F]"
            />
            <span className="text-xs font-medium text-[#111111]">
              Published (visible)
            </span>
          </label>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="submit"
            disabled={uploading || compressing || pendingItems.length === 0}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#D32F2F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#B71C1C] disabled:opacity-50 sm:w-auto"
          >
            {uploading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            <span>
              {uploading
                ? 'Uploading…'
                : `Publish ${pendingItems.length || ''} Photo${
                    pendingItems.length === 1 ? '' : 's'
                  }`}
            </span>
          </button>
        </div>
      </form>

      {/* Existing Photos Manager */}
      <div className="rounded-2xl border border-[#C9A24D]/25 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="font-serif text-xl font-semibold text-[#111111]">
            Manage Uploaded Photos ({filteredPhotos.length})
          </h2>

          <div className="grid gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#888]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search caption…"
                className="w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] py-2 pl-9 pr-3 text-xs text-[#111111] focus:border-[#C9A24D] focus:bg-white focus:outline-none lg:w-48"
              />
            </div>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value as 'All' | EventCategory)}
              aria-label="Filter by category"
              className="rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3 py-2 text-xs text-[#111111] focus:border-[#C9A24D] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {categoryBadgeLabel(cat)}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as 'all' | 'published' | 'hidden')
              }
              aria-label="Filter by publish status"
              className="rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3 py-2 text-xs text-[#111111] focus:border-[#C9A24D] focus:outline-none"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="hidden">Hidden</option>
            </select>
          </div>
        </div>

        {filteredPhotos.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#C9A24D]/35 bg-[#FAF8F5] px-6 py-12 text-center">
            <p className="font-serif text-lg text-[#111111]">No photos match your view</p>
            <p className="mt-1 text-xs text-[#6E6254]">
              Upload event photos above or adjust the search/category filter.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredPhotos.map((photo) => {
              const isBusy = busyPhotoId === photo.id;
              return (
                <article
                  key={photo.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#111111]/10 bg-[#FAF8F5] transition hover:border-[#C9A24D]/55"
                >
                  <div className="relative aspect-[4/3] bg-[#1C1A18]">
                    <img
                      src={photo.image_url}
                      alt={photo.title}
                      loading="lazy"
                      className={`h-full w-full object-cover transition ${
                        !photo.is_published ? 'opacity-45 grayscale' : ''
                      }`}
                    />
                    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
                      <span className="rounded-full bg-[#111111]/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#DFC37E]">
                        {categoryBadgeLabel(photo.category)}
                      </span>
                      {photo.is_featured && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C9A24D] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                          <Star className="h-2.5 w-2.5 fill-current" />
                          Hero
                        </span>
                      )}
                      {!photo.is_published && (
                        <span className="rounded-full bg-[#D32F2F] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                          Hidden
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-1 font-serif text-base font-semibold text-[#111111]">
                      {photo.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6E6254]">
                      {photo.event_date ? formatEventDate(photo.event_date) : 'No event date'}
                    </p>

                    <div className="mt-4 grid grid-cols-4 gap-1.5 border-t border-[#111111]/8 pt-3">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => openEditModal(photo)}
                        title="Edit details"
                        aria-label={`Edit ${photo.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#111111]/12 bg-white py-2 text-[#111111] transition hover:border-[#C9A24D] hover:bg-[#F3E9D2]/40 disabled:opacity-50"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleTogglePublished(photo)}
                        title={photo.is_published ? 'Hide from gallery' : 'Publish to gallery'}
                        aria-label={photo.is_published ? `Hide ${photo.title}` : `Publish ${photo.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#111111]/12 bg-white py-2 text-[#111111] transition hover:border-[#C9A24D] hover:bg-[#F3E9D2]/40 disabled:opacity-50"
                      >
                        {photo.is_published ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5 text-emerald-700" />
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleSetFeatured(photo)}
                        title={photo.is_featured ? 'Remove from Hero' : 'Set as Hero banner'}
                        aria-label={`Feature ${photo.title} on hero`}
                        className={`inline-flex items-center justify-center rounded-lg border py-2 transition disabled:opacity-50 ${
                          photo.is_featured
                            ? 'border-[#C9A24D] bg-[#C9A24D] text-[#111111]'
                            : 'border-[#111111]/12 bg-white text-[#9C7829] hover:border-[#C9A24D] hover:bg-[#F3E9D2]/40'
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${photo.is_featured ? 'fill-current' : ''}`}
                        />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setPhotoToDelete(photo)}
                        title="Delete photo"
                        aria-label={`Delete ${photo.title}`}
                        className="inline-flex items-center justify-center rounded-lg border border-[#D32F2F]/25 bg-white py-2 text-[#D32F2F] transition hover:bg-[#D32F2F] hover:text-white disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Photo Modal */}
      {editingPhoto && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[#111111]/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => !savingEdit && setEditingPhoto(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-[#C9A24D]/35 bg-white p-6 shadow-2xl animate-modal-in"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-semibold text-[#111111]">
                Edit Photo Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                className="rounded-lg p-1.5 text-[#666] hover:bg-[#FAF8F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 aspect-[16/9] overflow-hidden rounded-xl bg-[#111111]">
              <img
                src={editingPhoto.image_url}
                alt={editingPhoto.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]">
                  Title / Caption
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-4 py-2.5 text-sm focus:border-[#C9A24D] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]">
                    Category
                  </label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value as EventCategory)}
                    className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#C9A24D] focus:outline-none"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {categoryBadgeLabel(cat)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#4A4640]">
                    Event Date
                  </label>
                  <input
                    type="date"
                    value={editEventDate}
                    onChange={(e) => setEditEventDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#111111]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm focus:border-[#C9A24D] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-1">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#111111]">
                  <input
                    type="checkbox"
                    checked={editFeatured}
                    onChange={(e) => setEditFeatured(e.target.checked)}
                    className="h-4 w-4 accent-[#D32F2F]"
                  />
                  Featured on Hero
                </label>
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-[#111111]">
                  <input
                    type="checkbox"
                    checked={editPublished}
                    onChange={(e) => setEditPublished(e.target.checked)}
                    className="h-4 w-4 accent-[#D32F2F]"
                  />
                  Published (visible publicly)
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingPhoto(null)}
                className="rounded-xl border border-[#111111]/15 px-4 py-2.5 text-sm font-medium text-[#111111]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded-xl bg-[#D32F2F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#B71C1C] disabled:opacity-60"
              >
                {savingEdit ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(photoToDelete)}
        title="Delete this event photo?"
        description={`"${photoToDelete?.title ?? ''}" will be permanently removed from both your database and storage bucket.`}
        confirmLabel="Delete Permanently"
        loading={deleting}
        onCancel={() => setPhotoToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
};
