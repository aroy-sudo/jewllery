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
      className="bg-light-primary-container text-light-on-primary-container py-16 lg:py-20 overflow-x-hidden"
    >
      <div className="max-w-[1360px] mx-auto px-5 lg:px-page-margin">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8">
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

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Filter jewellery catalogue"
              className="inline-flex flex-wrap items-center gap-1.5 rounded-full bg-light-primary p-1.5 border border-dark-outline-variant"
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
                    className={`rounded-full px-4 py-2 font-label text-label-md transition-colors duration-state-change ${
                      isSelected
                        ? 'bg-light-surface-container-lowest text-light-primary'
                        : 'text-light-on-primary-container hover:text-light-on-primary'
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
            className="overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <HorizontalStagger
              key={activeTab}
              className="grid grid-flow-col auto-cols-[82%] sm:auto-cols-[calc(50%-12px)] lg:auto-cols-[calc(25%-18px)] gap-6 items-stretch"
            >
              {visibleProducts.map((product) => (
                <HorizontalStaggerItem key={product.id} className="flex">
                  <div className="w-full flex">
                    <ProductCard product={product} />
                  </div>
                </HorizontalStaggerItem>
              ))}
            </HorizontalStagger>
          </div>
        )}

        <div className="pt-10 flex justify-center">
          <motion.div whileTap={{ scale: 0.97 }}>
            <Link
              href={activeTab === 'all' ? '/shop' : `/shop?category=${activeTab}`}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-surface-container-lowest text-light-primary px-7 py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-sand-surface"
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
