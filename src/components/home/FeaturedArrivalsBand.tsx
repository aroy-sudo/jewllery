'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import { HorizontalStagger } from '@/components/motion/HorizontalStagger';
import { HorizontalStaggerItem } from '@/components/motion/HorizontalStaggerItem';
import { RevealText } from '@/components/motion/RevealText';
import { ProductCard } from '@/components/store/product-card';
import type { CatalogProduct } from '@/lib/queries/products';

const TABS = [
  { label: 'All Pieces', value: 'all' },
  { label: 'Rings', value: 'rings' },
  { label: 'Necklaces', value: 'necklaces' },
  { label: 'Earrings', value: 'earrings' },
  { label: 'Bracelets', value: 'bracelets' },
];

export function FeaturedArrivalsBand({
  products,
}: {
  products: CatalogProduct[];
}) {
  const [activeTab, setActiveTab] = useState('all');
  const trackRef = useRef<HTMLDivElement>(null);

  const visibleProducts =
    activeTab === 'all'
      ? products
      : products.filter((p) => p.category.toLowerCase() === activeTab);

  function scrollTrack(direction: 'left' | 'right') {
    const el = trackRef.current;
    if (!el) return;
    const distance = Math.max(el.clientWidth * 0.75, 300);
    el.scrollBy({
      left: direction === 'right' ? distance : -distance,
      behavior: 'smooth',
    });
  }

  return (
    <section
      id="catalogue"
      className="bg-light-primary-container text-light-on-primary-container py-12 sm:py-16 lg:py-20 overflow-x-clip"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 sm:gap-6 pb-6 sm:pb-8">
          <div>
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-primary-container">
              Season Edit
            </span>
            <RevealText delay={0.1}>
              <h2 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-primary mt-1">
                New Arrivals &amp; Catalogue
              </h2>
            </RevealText>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 min-w-0">
            <div
              role="tablist"
              aria-label="Filter jewellery catalogue"
              className="flex overflow-x-auto no-scrollbar gap-2 -mx-4 px-4 py-0.5 sm:mx-0 sm:px-1.5 sm:py-1.5 sm:inline-flex sm:flex-wrap sm:items-center sm:gap-1.5 sm:rounded-full sm:bg-light-primary sm:border sm:border-dark-outline-variant"
            >
              {TABS.map((tab) => {
                const isSelected = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveTab(tab.value)}
                    className={`shrink-0 whitespace-nowrap min-h-10 sm:min-h-0 rounded-full px-4 py-2 font-label text-label-md transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-light-surface-container-lowest text-light-primary'
                        : 'bg-light-primary/80 border border-dark-outline-variant/60 sm:bg-transparent sm:border-0 text-light-on-primary-container hover:text-light-on-primary'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="hidden sm:flex items-center gap-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                aria-label="Scroll featured pieces left"
                onClick={() => scrollTrack('left')}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-dark-outline-variant bg-light-primary text-light-on-primary transition-colors duration-state-change hover:bg-light-surface-container-lowest hover:text-light-primary"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                aria-label="Scroll featured pieces right"
                onClick={() => scrollTrack('right')}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-dark-outline-variant bg-light-primary text-light-on-primary transition-colors duration-state-change hover:bg-light-surface-container-lowest hover:text-light-primary"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            </div>
          </div>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="rounded-md bg-light-surface-container-lowest text-light-on-surface p-8 text-center border border-light-outline-variant">
            <p className="font-body text-body-lg text-light-on-surface-variant">
              No featured pieces in this category yet.
            </p>
          </div>
        ) : (
          <div
            ref={trackRef}
            className="flex overflow-x-auto snap-x snap-mandatory scroll-pl-4 -mx-4 px-4 sm:mx-0 sm:px-0 sm:block pb-2 no-scrollbar"
          >
            <HorizontalStagger
              key={activeTab}
              className="flex gap-3.5 w-max sm:w-auto sm:grid sm:grid-flow-col sm:auto-cols-[calc(50%-12px)] lg:auto-cols-[calc(25%-18px)] sm:gap-6 items-stretch"
            >
              {visibleProducts.map((product) => (
                <HorizontalStaggerItem
                  key={product.id}
                  className="w-[74vw] max-w-[290px] shrink-0 snap-start sm:w-full sm:max-w-none flex"
                >
                  <div className="w-full flex">
                    <ProductCard product={product} />
                  </div>
                </HorizontalStaggerItem>
              ))}
            </HorizontalStagger>
          </div>
        )}

        <div className="pt-8 sm:pt-10 flex justify-center">
          <motion.div whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
            <Link
              href={activeTab === 'all' ? '/shop' : `/shop?category=${activeTab}`}
              className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-lowest text-light-primary px-7 py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-sand-surface"
            >
              <span>Browse full catalogue</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
