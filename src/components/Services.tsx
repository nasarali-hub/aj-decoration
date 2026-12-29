import React from 'react';
import { ArrowRight, Baby, Cake, Heart, Sparkles } from 'lucide-react';
import { SERVICE_IMAGES } from '../lib/seedData';

interface ServicesProps {
  onSelectService: (eventType: string) => void;
}

const CORE_SERVICES = [
  {
    id: 'wedding',
    title: 'Wedding Stage & Reception',
    eventTypeValue: 'Wedding Stage & Reception',
    description:
      'Grand floral rings, cascading white-and-green garlands, velvet seating, and warm fairy-light curtains tailored for unforgettable wedding celebrations.',
    image: SERVICE_IMAGES.wedding,
    icon: Heart,
    highlights: ['Floral Circular Rings', 'Fairy-Light Curtains', 'Reception Mandaps'],
  },
  {
    id: 'birthday',
    title: 'Birthday Party Decoration',
    eventTypeValue: 'Birthday Party',
    description:
      'Sophisticated balloon garlands, ivory & gold layered backdrops, candlelit lounge corners, and custom cake pedestals for kids and milestone birthdays.',
    image: SERVICE_IMAGES.birthday,
    icon: Cake,
    highlights: ['Organic Balloon Arches', 'Custom Backdrops', 'Evening Garden Setups'],
  },
  {
    id: 'baby-shower',
    title: 'Baby Shower & Naming Ceremony',
    eventTypeValue: 'Baby Shower & Naming Ceremony',
    description:
      'Serene, auspicious setups with fresh jasmine garlands, decorated cradles, soft pastel drapes, and gentle warm lighting designed for joyful family memories.',
    image: SERVICE_IMAGES.babyShower,
    icon: Baby,
    highlights: ['Floral Cradle Styling', 'Fresh Jasmine Garlands', 'Photo Corner Backdrops'],
  },
];

export const Services: React.FC<ServicesProps> = ({ onSelectService }) => {
  return (
    <section id="services" className="relative bg-[#FAF8F5] py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D32F2F]">
            <span className="h-px w-6 bg-[#C9A24D]" />
            Our Services
            <span className="h-px w-6 bg-[#C9A24D]" />
          </div>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#111111] sm:text-4xl">
            Signature Setups for Every Celebration
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#55524C]">
            Thoughtfully styled stages and event environments designed around your venue,
            color palette, and traditions.
          </p>
        </div>

        {/* 3-Column Service Grid */}
        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {CORE_SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#C9A24D]/25 bg-white luxury-card-shadow transition-all duration-300 hover:-translate-y-1 hover:border-[#C9A24D]/55"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#1C1A18]">
                  <img
                    src={service.image}
                    alt={service.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent" />
                  <div className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[#C9A24D]/50 bg-[#111111]/75 text-[#DFC37E] backdrop-blur-sm">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="font-serif text-xl font-semibold text-[#111111]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#55524C]">
                    {service.description}
                  </p>

                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="rounded-full border border-[#C9A24D]/30 bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-medium text-[#6B5B3B]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => onSelectService(service.eventTypeValue)}
                    className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#D32F2F] transition hover:text-[#B71C1C]"
                  >
                    <span>Enquire Now</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* Expandable Custom Event Setups Banner */}
        <div className="mt-10 overflow-hidden rounded-2xl border border-[#C9A24D]/35 bg-[#111111] text-[#FAF8F5] shadow-xl">
          <div className="grid items-center gap-6 md:grid-cols-12">
            <div className="p-7 sm:p-9 md:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A24D]/40 bg-[#C9A24D]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DFC37E]">
                <Sparkles className="h-3.5 w-3.5" />
                Custom Event Setups
              </div>
              <h3 className="mt-4 font-serif text-2xl font-semibold sm:text-3xl">
                Planning an Engagement, Housewarming, or Custom Theme?
              </h3>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#E5DFD5]/80 sm:text-base">
                Beyond our signature packages, AJ Decoration builds bespoke floral arches,
                entrance walkways, fairy-light canopies, and stage installations tailored to
                any celebration and budget.
              </p>
              <button
                type="button"
                onClick={() => onSelectService('Custom Event Setup')}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#D32F2F] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#B71C1C]"
              >
                Plan a Custom Setup
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <div className="relative h-56 md:col-span-4 md:h-full">
              <img
                src={SERVICE_IMAGES.custom}
                alt="Custom evening banquet decoration with fairy lights and candles"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent md:bg-gradient-to-r" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
