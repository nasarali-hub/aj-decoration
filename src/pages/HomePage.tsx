import React, { useEffect, useMemo, useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Hero } from '../components/Hero';
import { Services } from '../components/Services';
import { Gallery } from '../components/Gallery';
import { FeedbackSection } from '../components/FeedbackSection';
import { ContactSection } from '../components/ContactSection';
import { Footer } from '../components/Footer';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';
import { fetchApprovedReviews, fetchPublishedPhotos } from '../lib/dataService';
import type { CustomerReview, EventPhoto } from '../types';

export const HomePage: React.FC = () => {
  const [photos, setPhotos] = useState<EventPhoto[]>([]);
  const [photosSource, setPhotosSource] = useState<'supabase' | 'starter'>('starter');
  const [photosLoading, setPhotosLoading] = useState(true);

  const [reviews, setReviews] = useState<CustomerReview[]>([]);
  const [reviewsSource, setReviewsSource] = useState<'supabase' | 'demo'>('demo');
  const [reviewsLoading, setReviewsLoading] = useState(true);

  const [selectedEventType, setSelectedEventType] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchPublishedPhotos()
      .then(({ photos: fetchedPhotos, source }) => {
        if (!active) return;
        setPhotos(fetchedPhotos);
        setPhotosSource(source);
      })
      .catch(() => {
        // Leave empty state cleanly on network error
      })
      .finally(() => {
        if (active) setPhotosLoading(false);
      });

    fetchApprovedReviews()
      .then(({ reviews: fetchedReviews, source }) => {
        if (!active) return;
        setReviews(fetchedReviews);
        setReviewsSource(source);
      })
      .catch(() => {
        // Leave empty state cleanly
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const featuredHeroImage = useMemo(() => {
    const featured = photos.find((p) => p.is_featured && p.is_published);
    return featured?.image_url ?? null;
  }, [photos]);

  const handleSelectService = (eventType: string) => {
    setSelectedEventType(eventType);
    const contactEl = document.getElementById('contact');
    contactEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#111111]">
      <Navbar />
      <main>
        <Hero featuredImageUrl={featuredHeroImage} />
        <Services onSelectService={handleSelectService} />
        <Gallery photos={photos} loading={photosLoading} source={photosSource} />
        <FeedbackSection
          reviews={reviews}
          loading={reviewsLoading}
          source={reviewsSource}
        />
        <ContactSection selectedEventType={selectedEventType} />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
};
