export type EventCategory = 'Wedding' | 'Birthday' | 'Baby Shower' | 'Other';

export type InquiryStatus = 'new' | 'contacted' | 'booked' | 'archived';

export interface EventPhoto {
  id: string;
  title: string;
  category: EventCategory;
  image_url: string;
  storage_path: string;
  event_date: string | null;
  is_featured: boolean;
  is_published: boolean;
  created_at: string;
  is_demo?: boolean;
}

export interface CustomerReview {
  id: string;
  customer_name: string;
  event_type: string;
  rating: number;
  message: string;
  event_date: string | null;
  is_approved: boolean;
  created_at: string;
  is_demo?: boolean;
}

export interface EventInquiry {
  id: string;
  name: string;
  phone: string;
  event_type: string;
  event_date: string | null;
  venue: string | null;
  message: string | null;
  status: InquiryStatus;
  created_at: string;
}

export interface CreatePhotoInput {
  title: string;
  category: EventCategory;
  event_date?: string | null;
  is_featured: boolean;
  is_published: boolean;
  file: Blob;
  fileName: string;
  mimeType: string;
}

export interface UpdatePhotoInput {
  title?: string;
  category?: EventCategory;
  event_date?: string | null;
  is_featured?: boolean;
  is_published?: boolean;
}

export interface CreateReviewInput {
  customer_name: string;
  event_type: string;
  rating: number;
  message: string;
  event_date?: string | null;
}

export interface CreateInquiryInput {
  name: string;
  phone: string;
  event_type: string;
  event_date?: string | null;
  venue?: string | null;
  message?: string | null;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  description?: string;
}
