'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';

const FALLBACK_IMAGE =
  'https://placehold.co/800x800/F6F1EA/8C6D3F.png?text=Aurelia+Jewellery';

const LUXURY_EASE = [0.22, 1, 0.36, 1] as const;

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const galleryImages = images.length > 0 ? images : [FALLBACK_IMAGE];
  const [activeIndex, setActiveIndex] = useState(0);
  const currentImage = galleryImages[activeIndex] ?? galleryImages[0];

  return (
    <div className="lg:col-span-6 flex flex-col gap-4">
      <div className="relative aspect-square w-full overflow-hidden rounded-md bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center group">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentImage}-${activeIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="w-full h-full flex items-center justify-center"
          >
            <JewelryImage
              src={currentImage}
              alt={title}
              className="w-full h-full object-contain p-8 transition-transform duration-700 ease-out group-hover:scale-105"
            />
          </motion.div>
        </AnimatePresence>

        {galleryImages.length > 1 && (
          <span className="absolute top-4 right-4 rounded-full bg-sand-surface text-on-sand-surface px-3 py-1 font-mono text-mono-sm tabular-nums">
            {activeIndex + 1} of {galleryImages.length}
          </span>
        )}
      </div>

      {galleryImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {galleryImages.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <motion.button
                key={`${img}-${idx}`}
                type="button"
                whileTap={{ scale: 0.97 }}
                aria-label={`View image ${idx + 1} of ${title}`}
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`flex flex-col items-center gap-1.5 rounded-md bg-light-surface-container-lowest p-2 transition-colors duration-state-change ${
                  isSelected
                    ? 'border-2 border-light-primary'
                    : 'border border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <JewelryImage
                  src={img}
                  alt={`${title} view ${idx + 1}`}
                  className="w-full aspect-square object-contain"
                />
                <span
                  className={`font-label text-label-sm ${
                    isSelected ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                  }`}
                >
                  View {idx + 1}
                </span>
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}
