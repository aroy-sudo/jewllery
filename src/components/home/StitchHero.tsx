'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { LUXURY_EASE } from '@/components/motion/easing';
import { FadeIn } from '@/components/motion/FadeIn';
import { ImageReveal } from '@/components/motion/ImageReveal';
import { RevealText } from '@/components/motion/RevealText';
import { formatINR } from '@/lib/format';
import type { CatalogProduct } from '@/lib/queries/products';
import { useCartStore } from '@/store/useCartStore';

const HERO_EDITORIAL_ARCH =
  'https://lh3.googleusercontent.com/aida/ALJJyrDinANXK16VK5_72SxfO8up9PHdUjWS4P0gW5ICTlWBpNFRerKcAbrS8UsJk9r8-ClzoQAlnRVSqwCuLt8wKy5hoQOVStyCHLiUQUOGDBZvNot2zB5PFzMfRlC-mZrjXP5fvcTaVGHjQAsvPiIA8aFemUkHt9AhdMAuxnqrVuEGkFnrfBkdI6Sx2A9R7HuCZNoX5zRtzNg0OZzlRcVgJK6jhfgiEo-nioiQfLnGcofRLwK0X2krY0C7pwIg1heo8dhiKufuqbDe';

const FALLBACK_MEDALLION =
  'https://lh3.googleusercontent.com/aida/ALJJyrDgbvIr7KYMteyTTK0zrMTLsRhUmPtcjJU9v08JqHkvPoPuAx6yxCov6u-vBZaZS8FuffHDHZAaUtZwxXRydcP-TK6JW5CbirEQ7lLaPzJUEBeFeecinHxgvLecmUwLQHBWBjA9-cN8qBDGqcNEBzI8g1QfYlAGt-eLiY9DKysahKwetPP45XNC8ZI0OsawWXYVKLF-J2InBOzc26lMkLmc3VA5KKPJiqOvMdUXAuNHRpLZoYlFZ3qXTv2AnsssuRP2A1vOH74K';

export function StitchHero({ featured }: { featured: CatalogProduct[] }) {
  const pieces = featured.slice(0, 3);
  const [index, setIndex] = useState(0);
  const active = pieces[index];
  const total = pieces.length;
  const medallionSrc = active?.images[0] ?? FALLBACK_MEDALLION;

  function handleQuickAdd() {
    if (!active) return;
    const variantId = active.variants[0]?.id ?? active.id;
    useCartStore.getState().addItem({
      variantId,
      productId: active.id,
      slug: active.slug,
      title: active.title,
      image: medallionSrc,
      priceInPaise: active.startingPriceInPaise,
    });
    useCartStore.getState().openDrawer();
  }

  return (
    <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-4 pb-10 sm:pt-8 sm:pb-14 lg:pt-12 lg:pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-14 items-center">
        {/* Left Column: Arch Editorial Photo + Overlapping Circular Product Medallion */}
        <div className="lg:col-span-5 relative flex justify-center lg:justify-start">
          <div className="relative w-full max-w-[330px] sm:max-w-[440px] mx-auto lg:mx-0">
            <ImageReveal immediate delay={0.1} duration={1.1}>
              <div className="overflow-hidden rounded-t-full rounded-b-md bg-sand-surface border border-light-outline-variant aspect-[4/5] max-h-[52svh] sm:aspect-[3/4] sm:max-h-none">
                <img
                  src={HERO_EDITORIAL_ARCH}
                  alt="Model wearing Aurelia 18k gold layered necklaces and solitaire ring"
                  className="w-full h-full object-cover"
                />
              </div>
            </ImageReveal>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3, ease: LUXURY_EASE }}
              className="absolute bottom-3 right-3 sm:-bottom-6 sm:-right-6 w-20 h-20 sm:w-44 sm:h-44 rounded-full bg-light-surface-container-lowest border-2 border-light-outline-variant p-1.5 sm:p-2 flex items-center justify-center shadow-lg transition-transform duration-surface-enter ease-surface-enter hover:scale-105"
            >
              <Link
                href={active ? `/products/${active.slug}` : '/shop'}
                aria-label={active ? `View ${active.title}` : 'Explore featured piece'}
                className="w-full h-full rounded-full overflow-hidden bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={medallionSrc}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: LUXURY_EASE }}
                    className="w-full h-full"
                  >
                    <JewelryImage
                      src={medallionSrc}
                      alt={active ? active.title : 'Featured Aurelia Solitaire Ring'}
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Right Column: Editorial Headline, CTAs, and Interactive Piece Switcher */}
        <div className="lg:col-span-7 flex flex-col gap-4 sm:gap-6 pt-1 lg:pt-0">
          <div className="flex flex-col gap-3 sm:gap-4">
            <h1 className="font-headline text-[2.25rem] leading-[1.08] sm:text-5xl lg:text-display-lg text-light-on-surface text-balance">
              <RevealText immediate delay={0.08}>
                Timeless Craft, Worn Every Day
              </RevealText>
            </h1>
            <FadeIn immediate delay={0.24} duration={0.9}>
              <p className="font-body text-body-md sm:text-body-lg text-light-on-surface-variant max-w-prose text-pretty">
                Handcrafted rings, sculptural necklaces, and heirloom earrings in 18k gold plated,
                sterling silver, and vermeil finishes, insured directly to your door.
              </p>
            </FadeIn>
          </div>

          <FadeIn immediate delay={0.36} duration={0.9}>
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-5 pt-1">
              <motion.div whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
                <Link
                  href="/shop"
                  className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-7 py-3.5 transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
                >
                  <span className="font-label text-label-lg">Shop all jewellery</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </motion.div>

              <Link
                href="/#collections"
                className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center sm:justify-start font-label text-label-lg text-light-primary underline underline-offset-4 decoration-light-outline-variant hover:decoration-light-primary transition-colors duration-state-change"
              >
                Explore collections
              </Link>
            </div>
          </FadeIn>

          {active && total > 0 && (
            <FadeIn immediate delay={0.48} duration={0.9}>
              <div className="mt-2 sm:mt-4 pt-5 sm:pt-6 border-t border-light-outline-variant flex flex-col gap-4">
                {total > 1 && (
                  <div className="flex sm:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
                    {pieces.map((piece, i) => {
                      const isSelected = i === index;
                      return (
                        <button
                          key={piece.id}
                          type="button"
                          onClick={() => setIndex(i)}
                          aria-pressed={isSelected}
                          className={`min-h-11 shrink-0 inline-flex items-center gap-2 rounded-full border pl-1.5 pr-3 py-1 transition-colors duration-state-change ${
                            isSelected
                              ? 'border-light-primary bg-light-surface-container-lowest text-light-on-surface'
                              : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                          }`}
                        >
                          <span className="w-7 h-7 rounded-full overflow-hidden bg-light-surface border border-light-outline-variant shrink-0">
                            <JewelryImage
                              src={piece.images[0] ?? FALLBACK_MEDALLION}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          </span>
                          <span className="font-label text-label-sm whitespace-nowrap max-w-[110px] truncate">
                            {piece.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-mono-sm text-light-secondary tabular-nums">
                      0{index + 1} / 0{total}
                    </span>
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      {pieces.map((piece, i) => (
                        <span
                          key={piece.id}
                          className={`h-0.5 transition-all duration-state-change ${
                            i === index
                              ? 'w-6 bg-light-primary'
                              : 'w-4 bg-light-outline-variant'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  {total > 1 && (
                    <div className="flex items-center gap-2">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        aria-label="Previous featured piece"
                        onClick={() => setIndex((prev) => (prev - 1 + total) % total)}
                        className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary"
                      >
                        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      </motion.button>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        aria-label="Next featured piece"
                        onClick={() => setIndex((prev) => (prev + 1) % total)}
                        className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary"
                      >
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </motion.button>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="font-label text-label-md text-light-secondary uppercase tracking-wider">
                      Featured {active.category}
                    </span>
                    <Link
                      href={`/products/${active.slug}`}
                      className="block font-headline text-headline-sm sm:text-headline-md text-light-on-surface hover:text-light-primary transition-colors"
                    >
                      {active.title}
                    </Link>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {active.metalType} · {active.variants.length}{' '}
                      {active.variants.length === 1 ? 'variant' : 'variants'}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
                      {formatINR(active.startingPriceInPaise)}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={handleQuickAdd}
                      className="min-h-11 sm:min-h-0 inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface transition-colors duration-state-change hover:border-light-primary hover:bg-light-primary hover:text-light-on-primary"
                    >
                      <span>Add to bag</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </motion.button>
                  </div>
                </div>
              </div>
            </FadeIn>
          )}
        </div>
      </div>
    </section>
  );
}
