import type { CustomerReview, EventPhoto } from '../types';

/**
 * Verified high-resolution starter showcase photography (including bespoke generated
 * evening garden birthday setup) displayed until live photos are uploaded via /admin.
 */
export const HERO_FALLBACK_IMAGE =
  'https://images.pexels.com/photos/34389342/pexels-photo-34389342.jpeg?auto=compress&cs=tinysrgb&w=1800';

export const SERVICE_IMAGES = {
  wedding:
    'https://images.pexels.com/photos/13156145/pexels-photo-13156145.jpeg?auto=compress&cs=tinysrgb&w=1200',
  birthday: '/images/birthday-garden-evening.jpg',
  babyShower:
    'https://images.pexels.com/photos/30230230/pexels-photo-30230230.jpeg?auto=compress&cs=tinysrgb&w=1200',
  custom:
    'https://images.unsplash.com/photo-1543209747-b071d04ca066?auto=format&fit=crop&w=1200&q=85',
};

export const STARTER_PHOTOS: EventPhoto[] = [
  {
    id: 'starter-1',
    title: 'Grand Floral Wedding Stage & White Sofa',
    category: 'Wedding',
    image_url:
      'https://images.pexels.com/photos/34389342/pexels-photo-34389342.jpeg?auto=compress&cs=tinysrgb&w=1400',
    storage_path: '',
    event_date: '2026-11-18',
    is_featured: true,
    is_published: true,
    created_at: '2026-11-18T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-2',
    title: 'Traditional Reception Stage & Mandap Florals',
    category: 'Wedding',
    image_url:
      'https://images.pexels.com/photos/13156145/pexels-photo-13156145.jpeg?auto=compress&cs=tinysrgb&w=1400',
    storage_path: '',
    event_date: '2026-11-02',
    is_featured: false,
    is_published: true,
    created_at: '2026-11-02T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-3',
    title: 'White Floral Arch & Modern Stage Setup',
    category: 'Wedding',
    image_url:
      'https://images.unsplash.com/photo-1625076932159-61a032e2b7ad?auto=format&fit=crop&w=1400&q=85',
    storage_path: '',
    event_date: '2026-10-20',
    is_featured: false,
    is_published: true,
    created_at: '2026-10-20T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-4',
    title: 'Evening Garden Fairy-Light Birthday Lounge',
    category: 'Birthday',
    image_url: '/images/birthday-garden-evening.jpg',
    storage_path: '',
    event_date: '2026-10-08',
    is_featured: false,
    is_published: true,
    created_at: '2026-10-08T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-5',
    title: 'Warm Fairy-Light Dinner & Celebration Table',
    category: 'Birthday',
    image_url:
      'https://images.unsplash.com/photo-1543209747-b071d04ca066?auto=format&fit=crop&w=1400&q=85',
    storage_path: '',
    event_date: '2026-09-25',
    is_featured: false,
    is_published: true,
    created_at: '2026-09-25T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-6',
    title: 'Floral Arch Baby Shower & Welcome Decor',
    category: 'Baby Shower',
    image_url:
      'https://images.pexels.com/photos/30230230/pexels-photo-30230230.jpeg?auto=compress&cs=tinysrgb&w=1400',
    storage_path: '',
    event_date: '2026-09-12',
    is_featured: false,
    is_published: true,
    created_at: '2026-09-12T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-7',
    title: 'Elegant Balloon & Table Baby Shower Setup',
    category: 'Baby Shower',
    image_url:
      'https://images.pexels.com/photos/29579730/pexels-photo-29579730.jpeg?auto=compress&cs=tinysrgb&w=1400',
    storage_path: '',
    event_date: '2026-08-29',
    is_featured: false,
    is_published: true,
    created_at: '2026-08-29T10:00:00Z',
    is_demo: true,
  },
  {
    id: 'starter-8',
    title: 'Classic Indian Wedding Floral Installation',
    category: 'Other',
    image_url:
      'https://images.pexels.com/photos/40539138/pexels-photo-40539138.jpeg?auto=compress&cs=tinysrgb&w=1400',
    storage_path: '',
    event_date: '2026-08-14',
    is_featured: false,
    is_published: true,
    created_at: '2026-08-14T10:00:00Z',
    is_demo: true,
  },
];

/**
 * Editable demo sample testimonials — clearly badged in the UI as Sample Demo
 * entries so they are never misrepresented as verified customer quotes.
 */
export const SAMPLE_DEMO_REVIEWS: CustomerReview[] = [
  {
    id: 'demo-review-1',
    customer_name: 'Karthik & Priya',
    event_type: 'Wedding Stage & Reception',
    rating: 5,
    message:
      'Sample demo entry — replace with real customer feedback inside Admin → Reviews. Guests loved the circular floral ring and warm fairy-light backdrop.',
    event_date: '2026-11-18',
    is_approved: true,
    created_at: '2026-11-19T12:00:00Z',
    is_demo: true,
  },
  {
    id: 'demo-review-2',
    customer_name: 'Farhana Begum',
    event_type: 'Baby Shower & Naming Ceremony',
    rating: 5,
    message:
      'Sample demo entry — replace with real customer feedback inside Admin → Reviews. Clean jasmine garlands and warm lighting set up right on time.',
    event_date: '2026-09-12',
    is_approved: true,
    created_at: '2026-09-13T12:00:00Z',
    is_demo: true,
  },
  {
    id: 'demo-review-3',
    customer_name: 'Suresh Kumar',
    event_type: 'Birthday Party',
    rating: 5,
    message:
      'Sample demo entry — replace with real customer feedback inside Admin → Reviews. Smooth coordination on WhatsApp and an elegant gold & ivory setup.',
    event_date: '2026-10-08',
    is_approved: true,
    created_at: '2026-10-09T12:00:00Z',
    is_demo: true,
  },
];
