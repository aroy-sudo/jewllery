'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { useRef, useState, type PointerEvent } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { LUXURY_EASE } from '@/components/motion/easing';

const FALLBACK_IMAGE =
  'https://placehold.co/800x800/F6F1EA/8C6D3F.png?text=Aurelia+Jewellery';

function resolveHighResSrc(src: string): string {
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('/')
  ) {
    return src;
  }

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/w_1600,f_auto,q_auto/${src}`;
  }

  return src;
}

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const galleryImages = images.length > 0 ? images : [FALLBACK_IMAGE];
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZooming, setIsZooming] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const mobileCarouselRef = useRef<HTMLDivElement>(null);

  const currentImage = galleryImages[activeIndex] ?? galleryImages[0];
  const zoomImageSrc = resolveHighResSrc(currentImage);

  function handleMobileScroll() {
    const el = mobileCarouselRef.current;
    if (!el || el.clientWidth <= 0) return;
    const nextIndex = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(galleryImages.length - 1, nextIndex));
    if (clamped !== activeIndex) {
      setActiveIndex(clamped);
    }
  }

  function scrollToMobileSlide(idx: number) {
    const el = mobileCarouselRef.current;
    setActiveIndex(idx);
    if (!el) return;
    el.scrollTo({
      left: idx * el.clientWidth,
      behavior: 'smooth',
    });
  }

  function updateCursorOrigin(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const x = Math.min(
      100,
      Math.max(0, ((e.clientX - rect.left) / rect.width) * 100)
    );
    const y = Math.min(
      100,
      Math.max(0, ((e.clientY - rect.top) / rect.height) * 100)
    );
    setZoomOrigin({ x, y });
  }

  function handlePointerEnter(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    updateCursorOrigin(e);
    setIsZooming(true);
  }

  function handlePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    if (!isZooming) setIsZooming(true);
    updateCursorOrigin(e);
  }

  function handlePointerLeave(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    setIsZooming(false);
  }

  return (
    <div className="lg:col-span-6 flex flex-col gap-4">
      {/* Mobile Native Touch-Swipe Gallery */}
      <div className="md:hidden flex flex-col gap-3">
        <div className="relative rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
          <div
            ref={mobileCarouselRef}
            onScroll={handleMobileScroll}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
            aria-label={`${title} image gallery`}
          >
            {galleryImages.map((img, idx) => (
              <div
                key={`mobile-${img}-${idx}`}
                className="w-full shrink-0 snap-center aspect-[4/5] flex items-center justify-center p-5"
              >
                <JewelryImage
                  src={img}
                  alt={`${title} view ${idx + 1}`}
                  className="w-full h-full object-contain select-none"
                />
              </div>
            ))}
          </div>

          {galleryImages.length > 1 && (
            <span className="absolute top-3 right-3 rounded-full bg-sand-surface/95 text-on-sand-surface px-3 py-1 font-mono text-mono-sm tabular-nums pointer-events-none">
              {activeIndex + 1} / {galleryImages.length}
            </span>
          )}
        </div>

        {galleryImages.length > 1 && (
          <div
            className="flex items-center justify-center gap-2"
            aria-label="Select gallery image"
          >
            {galleryImages.map((_, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={`dot-${idx}`}
                  type="button"
                  aria-label={`View image ${idx + 1} of ${galleryImages.length}`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => scrollToMobileSlide(idx)}
                  className="inline-flex items-center justify-center min-h-8 min-w-6"
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all duration-state-change ${
                      isSelected
                        ? 'w-6 bg-light-primary'
                        : 'w-2 bg-light-outline-variant'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Gallery with Macro Hover Loupe */}
      <div
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="hidden md:flex relative aspect-square w-full overflow-hidden rounded-md bg-light-surface-container-lowest border border-light-outline-variant items-center justify-center md:cursor-crosshair"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentImage}-${activeIndex}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: LUXURY_EASE }}
            className="w-full h-full flex items-center justify-center"
          >
            <img
              src={zoomImageSrc}
              alt={title}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: isZooming ? 'scale(2.25)' : 'scale(1)',
              }}
              className={`w-full h-full object-contain p-8 select-none transition-transform ${
                isZooming ? 'duration-150 ease-out' : 'duration-500 ease-out'
              }`}
            />
          </motion.div>
        </AnimatePresence>

        {galleryImages.length > 1 && (
          <span className="absolute top-4 right-4 rounded-full bg-sand-surface text-on-sand-surface px-3 py-1 font-mono text-mono-sm tabular-nums pointer-events-none">
            {activeIndex + 1} of {galleryImages.length}
          </span>
        )}

        <span
          aria-hidden="true"
          className={`hidden md:inline-flex items-center gap-1.5 absolute bottom-4 right-4 rounded-full bg-[#FBF9F6]/90 border border-[#C6C8BC] px-3 py-1 font-label text-label-sm text-[#45483F] pointer-events-none transition-opacity duration-200 ${
            isZooming ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <Search className="w-3 h-3 text-[#566244]" />
          <span>Hover to inspect</span>
        </span>
      </div>

      {galleryImages.length > 1 && (
        <div className="hidden md:grid grid-cols-4 gap-3">
          {galleryImages.map((img, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <motion.button
                key={`${img}-${idx}`}
                type="button"
                whileTap={{ scale: 0.97 }}
                aria-label={`View image ${idx + 1} of ${title}`}
                aria-pressed={isSelected}
                onClick={() => {
                  setActiveIndex(idx);
                  setIsZooming(false);
                }}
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
                    isSelected
                      ? 'text-light-on-surface'
                      : 'text-light-on-surface-variant'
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
