'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: 'Rings', value: 'rings' },
  { label: 'Necklaces', value: 'necklaces' },
  { label: 'Earrings', value: 'earrings' },
  { label: 'Bracelets', value: 'bracelets' },
];

const METALS = [
  { label: 'Metal: All', value: 'all' },
  { label: '18K Gold Plated', value: '18K Gold Plated' },
  { label: '925 Sterling Silver', value: '925 Sterling Silver' },
  { label: 'Rose Gold Vermeil', value: 'Rose Gold Vermeil' },
];

const SORT_OPTIONS = [
  { label: 'Sort: Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
];

type CatalogFiltersProps = {
  activeCategory: string;
  activeMetal: string;
  activeSort: string;
  activeQuery?: string;
  totalCount: number;
};

function buildShopHref(next: {
  category?: string;
  metal?: string;
  sort?: string;
  q?: string;
}) {
  const params = new URLSearchParams();
  if (next.q && next.q.trim().length > 0) {
    params.set('q', next.q.trim());
  }
  if (next.category && next.category !== 'all') {
    params.set('category', next.category);
  }
  if (next.metal && next.metal !== 'all') {
    params.set('metal', next.metal);
  }
  if (next.sort && next.sort !== 'newest') {
    params.set('sort', next.sort);
  }
  const qs = params.toString();
  return qs ? `/shop?${qs}` : '/shop';
}

export function CatalogFilters({
  activeCategory,
  activeMetal,
  activeSort,
  activeQuery = '',
  totalCount,
}: CatalogFiltersProps) {
  const router = useRouter();

  const normalizedCategory = activeCategory.toLowerCase() || 'all';
  const normalizedMetal = activeMetal || 'all';
  const normalizedSort = activeSort || 'newest';
  const normalizedQuery = activeQuery.trim();

  return (
    <div className="pt-5 sm:pt-6 flex flex-col gap-3.5 sm:gap-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-2.5 min-w-0">
          <div
            role="tablist"
            aria-label="Filter by category"
            className="flex overflow-x-auto no-scrollbar gap-1.5 -mx-4 px-4 py-0.5 sm:mx-0 sm:px-1 sm:py-1 sm:inline-flex sm:flex-wrap sm:items-center sm:rounded-full sm:bg-sand-surface"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = normalizedCategory === cat.value;
              return (
                <Link
                  key={cat.value}
                  role="tab"
                  aria-selected={isSelected}
                  href={buildShopHref({
                    category: cat.value,
                    metal: normalizedMetal,
                    sort: normalizedSort,
                    q: normalizedQuery,
                  })}
                  className={`shrink-0 whitespace-nowrap min-h-10 sm:min-h-0 inline-flex items-center rounded-full px-4 py-1.5 font-label text-label-md transition-colors duration-state-change ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-sand-surface/85 sm:bg-transparent text-on-sand-surface hover:bg-light-surface-container-lowest'
                  }`}
                >
                  {cat.label}
                </Link>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:hidden">
            <select
              aria-label="Filter by metal"
              value={normalizedMetal}
              onChange={(e) => {
                router.push(
                  buildShopHref({
                    category: normalizedCategory,
                    metal: e.target.value,
                    sort: normalizedSort,
                    q: normalizedQuery,
                  })
                );
              }}
              className="w-full min-h-11 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-base text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {METALS.map((metal) => (
                <option key={metal.value} value={metal.value}>
                  {metal.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort pieces"
              value={normalizedSort}
              onChange={(e) => {
                router.push(
                  buildShopHref({
                    category: normalizedCategory,
                    metal: normalizedMetal,
                    sort: e.target.value,
                    q: normalizedQuery,
                  })
                );
              }}
              className="w-full min-h-11 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-base text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <select
            aria-label="Filter by metal"
            value={normalizedMetal}
            onChange={(e) => {
              router.push(
                buildShopHref({
                  category: normalizedCategory,
                  metal: e.target.value,
                  sort: normalizedSort,
                  q: normalizedQuery,
                })
              );
            }}
            className="hidden sm:inline-block rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {METALS.map((metal) => (
              <option key={metal.value} value={metal.value}>
                {metal.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4">
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            {totalCount} {totalCount === 1 ? 'PIECE' : 'PIECES'}
          </span>

          <select
            aria-label="Sort pieces"
            value={normalizedSort}
            onChange={(e) => {
              router.push(
                buildShopHref({
                  category: normalizedCategory,
                  metal: normalizedMetal,
                  sort: e.target.value,
                  q: normalizedQuery,
                })
              );
            }}
            className="hidden sm:inline-block rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {normalizedQuery && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={buildShopHref({
              category: normalizedCategory,
              metal: normalizedMetal,
              sort: normalizedSort,
              q: '',
            })}
            aria-label={`Clear search query "${normalizedQuery}"`}
            className="inline-flex items-center gap-2 rounded-full border border-light-primary/35 bg-light-surface-container-lowest px-3.5 py-1 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors"
          >
            <span>Searching: &ldquo;{normalizedQuery}&rdquo;</span>
            <X className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
