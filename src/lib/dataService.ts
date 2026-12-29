import { isSupabaseConfigured, STORAGE_BUCKET, supabase } from './supabase';
import { SAMPLE_DEMO_REVIEWS, STARTER_PHOTOS } from './seedData';
import type {
  CreateInquiryInput,
  CreatePhotoInput,
  CreateReviewInput,
  CustomerReview,
  EventInquiry,
  EventPhoto,
  InquiryStatus,
  UpdatePhotoInput,
} from '../types';

const LOCAL_REVIEWS_KEY = 'aj_events_local_reviews_v1';
const LOCAL_INQUIRIES_KEY = 'aj_events_local_inquiries_v1';

function readLocalList<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalList<T>(key: string, list: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Ignore storage quota issues
  }
}

// ============================================================
// PUBLIC QUERIES
// ============================================================

export async function fetchPublishedPhotos(): Promise<{
  photos: EventPhoto[];
  source: 'supabase' | 'starter';
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { photos: STARTER_PHOTOS, source: 'starter' };
  }

  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    // Show starter visual showcase until owner publishes first real event photo
    return { photos: STARTER_PHOTOS, source: 'starter' };
  }

  return { photos: data as EventPhoto[], source: 'supabase' };
}

export async function fetchApprovedReviews(): Promise<{
  reviews: CustomerReview[];
  source: 'supabase' | 'demo';
}> {
  if (!isSupabaseConfigured || !supabase) {
    return { reviews: SAMPLE_DEMO_REVIEWS, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('is_approved', true)
    .order('created_at', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    return { reviews: SAMPLE_DEMO_REVIEWS, source: 'demo' };
  }

  return { reviews: data as CustomerReview[], source: 'supabase' };
}

export async function submitPublicReview(input: CreateReviewInput): Promise<{
  savedTo: 'supabase' | 'local';
  review: CustomerReview;
}> {
  const payload = {
    customer_name: input.customer_name.trim(),
    event_type: input.event_type,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    message: input.message.trim(),
    event_date: input.event_date || null,
    is_approved: false,
  };

  if (!isSupabaseConfigured || !supabase) {
    const localReview: CustomerReview = {
      id: `local-rev-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString(),
    };
    const existing = readLocalList<CustomerReview>(LOCAL_REVIEWS_KEY);
    writeLocalList(LOCAL_REVIEWS_KEY, [localReview, ...existing]);
    return { savedTo: 'local', review: localReview };
  }

  const { error } = await supabase.from('reviews').insert(payload);

  if (error) {
    throw new Error(error.message);
  }

  return {
    savedTo: 'supabase',
    review: {
      id: `pending-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString(),
    },
  };
}

export async function submitPublicInquiry(input: CreateInquiryInput): Promise<{
  savedTo: 'supabase' | 'local';
  inquiry: EventInquiry;
}> {
  const payload = {
    name: input.name.trim(),
    phone: input.phone.trim(),
    event_type: input.event_type,
    event_date: input.event_date || null,
    venue: input.venue?.trim() || null,
    message: input.message?.trim() || null,
    status: 'new' as InquiryStatus,
  };

  if (!isSupabaseConfigured || !supabase) {
    const localInquiry: EventInquiry = {
      id: `local-inq-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString(),
    };
    const existing = readLocalList<EventInquiry>(LOCAL_INQUIRIES_KEY);
    writeLocalList(LOCAL_INQUIRIES_KEY, [localInquiry, ...existing]);
    return { savedTo: 'local', inquiry: localInquiry };
  }

  const { error } = await supabase.from('inquiries').insert(payload);

  if (error) {
    throw new Error(error.message);
  }

  return {
    savedTo: 'supabase',
    inquiry: {
      id: `submitted-${Date.now()}`,
      ...payload,
      created_at: new Date().toISOString(),
    },
  };
}

// ============================================================
// ADMIN QUERIES & MUTATIONS (Supabase Auth Required)
// ============================================================

function assertSupabase() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.'
    );
  }
  return supabase;
}

export async function fetchAllPhotosAdmin(): Promise<EventPhoto[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from('photos')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as EventPhoto[];
}

export async function uploadAndCreatePhoto(input: CreatePhotoInput): Promise<EventPhoto> {
  const client = assertSupabase();

  const categorySlug = input.category.toLowerCase().replace(/\s+/g, '-');
  const uniquePrefix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const storagePath = `${categorySlug}/${uniquePrefix}-${input.fileName}`;

  const { error: uploadError } = await client.storage
    .from(STORAGE_BUCKET)
    .upload(storagePath, input.file, {
      contentType: input.mimeType,
      cacheControl: '31536000',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data: urlData } = client.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  const publicUrl = urlData.publicUrl;

  if (input.is_featured) {
    await client
      .from('photos')
      .update({ is_featured: false })
      .eq('is_featured', true);
  }

  const { data, error: insertError } = await client
    .from('photos')
    .insert({
      title: input.title.trim() || `${input.category} Decoration`,
      category: input.category,
      image_url: publicUrl,
      storage_path: storagePath,
      event_date: input.event_date || null,
      is_featured: input.is_featured,
      is_published: input.is_published,
    })
    .select('*')
    .single();

  if (insertError) {
    // Attempt cleanup of orphaned storage file
    await client.storage.from(STORAGE_BUCKET).remove([storagePath]);
    throw new Error(`Failed to save photo record: ${insertError.message}`);
  }

  return data as EventPhoto;
}

export async function updatePhotoAdmin(
  id: string,
  updates: UpdatePhotoInput
): Promise<EventPhoto> {
  const client = assertSupabase();

  if (updates.is_featured === true) {
    await client
      .from('photos')
      .update({ is_featured: false })
      .eq('is_featured', true)
      .neq('id', id);
  }

  const { data, error } = await client
    .from('photos')
    .update(updates)
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as EventPhoto;
}

export async function deletePhotoAdmin(photo: EventPhoto): Promise<void> {
  const client = assertSupabase();

  const { error: dbError } = await client
    .from('photos')
    .delete()
    .eq('id', photo.id);

  if (dbError) throw new Error(dbError.message);

  if (photo.storage_path) {
    const { error: storageError } = await client.storage
      .from(STORAGE_BUCKET)
      .remove([photo.storage_path]);

    if (storageError) {
      console.warn('Database record deleted, storage cleanup failed:', storageError.message);
    }
  }
}

export async function fetchAllReviewsAdmin(): Promise<CustomerReview[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as CustomerReview[];
}

export async function setReviewApprovalAdmin(
  id: string,
  is_approved: boolean
): Promise<CustomerReview> {
  const client = assertSupabase();
  const { data, error } = await client
    .from('reviews')
    .update({ is_approved })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as CustomerReview;
}

export async function deleteReviewAdmin(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from('reviews').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchAllInquiriesAdmin(): Promise<EventInquiry[]> {
  const client = assertSupabase();
  const { data, error } = await client
    .from('inquiries')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data || []) as EventInquiry[];
}

export async function updateInquiryStatusAdmin(
  id: string,
  status: InquiryStatus
): Promise<EventInquiry> {
  const client = assertSupabase();
  const { data, error } = await client
    .from('inquiries')
    .update({ status })
    .eq('id', id)
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return data as EventInquiry;
}

export async function deleteInquiryAdmin(id: string): Promise<void> {
  const client = assertSupabase();
  const { error } = await client.from('inquiries').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
