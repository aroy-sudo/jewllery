'use client';

import { ArrowLeft, ArrowRight, Quote } from 'lucide-react';
import { useState } from 'react';

const REVIEWS = [
  {
    quote:
      '"Amazing service. My ring was a bit too big and they offered to resize it for free and very swiftly. It feels like it was made for my hand."',
    author: 'Kathryn Murphy',
    location: 'Customer, Mumbai · Solis Signet Ring',
  },
  {
    quote:
      '"The herringbone chain drapes like liquid gold. Every clasp and finish feels heirloom-grade and arrived in insured packaging."',
    author: 'Eleanor Vance',
    location: 'Customer, Bengaluru · Alya Herringbone Chain',
  },
  {
    quote:
      '"I wear the sculpted huggies every single day—featherlight, warm tone, and zero irritation from morning to evening."',
    author: 'Claire Moreau',
    location: 'Customer, New Delhi · Vera Sculpted Huggies',
  },
];

export function HomeReviews() {
  const [index, setIndex] = useState(0);
  const current = REVIEWS[index];

  return (
    <div className="lg:col-span-7 flex flex-col gap-6">
      <Quote className="w-10 h-10 text-light-secondary" aria-hidden="true" />
      <blockquote className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-pretty">
        {current.quote}
      </blockquote>
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-light-outline-variant">
        <div>
          <p className="font-title text-title-md text-light-on-surface">{current.author}</p>
          <p className="font-body text-body-md text-light-on-surface-variant">
            {current.location}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            aria-label="Previous customer review"
            onClick={() => setIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length)}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next customer review"
            onClick={() => setIndex((prev) => (prev + 1) % REVIEWS.length)}
            className="inline-flex items-center justify-center w-11 h-11 sm:w-10 sm:h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary"
          >
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
