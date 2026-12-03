import { and, asc, desc, eq, ilike, ne, or, type SQL } from 'drizzle-orm';
import { connection } from 'next/server';
import { cache } from 'react';
import { getDb } from '@/db';
import { products, productVariants, type Product, type ProductVariant } from '@/db/schema';

export type CatalogProduct = Product & {
  variants: ProductVariant[];
  startingPriceInPaise: number;
  inStock: boolean;
};

export type CatalogFilters = {
  category?: string;
  metal?: string;
  sort?: string;
  query?: string;
};

const METAL_PARAM_ALIASES: Record<string, string> = {
  '18k-gold-plated': '18K Gold Plated',
  '925-sterling-silver': '925 Sterling Silver',
  'rose-gold-vermeil': 'Rose Gold Vermeil',
};

function enrichProduct(
  product: Product & { variants: ProductVariant[] }
): CatalogProduct {
  const prices = product.variants.map((v) => v.priceInPaise);
  const startingPriceInPaise = prices.length > 0 ? Math.min(...prices) : 0;
  const inStock = product.variants.some((v) => v.stockCount > 0);

  return {
    ...product,
    startingPriceInPaise,
    inStock,
  };
}

/**
 * Fetches active catalog products with their variants, filtered by category/metal and sorted server-side.
 */
export async function getCatalogProducts(
  filters: CatalogFilters = {}
): Promise<CatalogProduct[]> {
  await connection();
  const db = getDb();
  const conditions: SQL[] = [eq(products.isActive, true)];

  const category = filters.category?.trim();
  if (category && category.toLowerCase() !== 'all') {
    conditions.push(ilike(products.category, category));
  }

  const rawMetal = filters.metal?.trim();
  if (rawMetal && rawMetal.toLowerCase() !== 'all') {
    const normalizedMetal = METAL_PARAM_ALIASES[rawMetal.toLowerCase()] ?? rawMetal;
    conditions.push(ilike(products.metalType, normalizedMetal));
  }

  const rawQuery = filters.query?.trim();
  if (rawQuery) {
    const pattern = `%${rawQuery}%`;
    const keywordMatch = or(
      ilike(products.title, pattern),
      ilike(products.description, pattern),
      ilike(products.category, pattern),
      ilike(products.metalType, pattern)
    );
    if (keywordMatch) {
      conditions.push(keywordMatch);
    }
  }

  const rows = await db.query.products.findMany({
    where: and(...conditions),
    with: {
      variants: true,
    },
    orderBy: [desc(products.createdAt)],
  });

  const enriched = rows.map(enrichProduct);

  if (filters.sort === 'price_asc') {
    return enriched.sort((a, b) => a.startingPriceInPaise - b.startingPriceInPaise);
  }

  if (filters.sort === 'price_desc') {
    return enriched.sort((a, b) => b.startingPriceInPaise - a.startingPriceInPaise);
  }

  return enriched;
}

/**
 * Fetches featured active products with their variants for the storefront home page.
 */
export async function getFeaturedProducts(limit = 4): Promise<CatalogProduct[]> {
  await connection();
  const db = getDb();

  const rows = await db.query.products.findMany({
    where: eq(products.isActive, true),
    with: {
      variants: true,
    },
    orderBy: [desc(products.createdAt)],
    limit,
  });

  return rows.map(enrichProduct);
}

export type ProductWithVariants = Product & {
  variants: ProductVariant[];
};

/**
 * Fetches a single active product by slug along with its variants, or null if not found.
 * Memoized per request with React cache() so generateMetadata and the page share one query.
 */
export const getProductBySlug = cache(
  async (slug: string): Promise<ProductWithVariants | null> => {
    await connection();
    const db = getDb();

    const product = await db.query.products.findFirst({
      where: and(eq(products.slug, slug), eq(products.isActive, true)),
      with: {
        variants: {
          orderBy: [asc(productVariants.createdAt)],
        },
      },
    });

    return product ?? null;
  }
);

/**
 * Fetches complementary active products for cross-selling ("Complete the Stack"),
 * prioritizing distinct categories and matching metal finish.
 */
export async function getComplementaryProducts(
  currentProductId: string,
  currentCategory: string,
  metalType: string,
  limit = 3
): Promise<CatalogProduct[]> {
  await connection();
  const db = getDb();

  const rows = await db.query.products.findMany({
    where: and(eq(products.isActive, true), ne(products.id, currentProductId)),
    with: {
      variants: {
        orderBy: [asc(productVariants.createdAt)],
      },
    },
    orderBy: [desc(products.createdAt)],
  });

  const withVariants = rows.filter((p) => p.variants.length > 0);
  const currentCatNorm = currentCategory.trim().toLowerCase();
  const metalNorm = metalType.trim().toLowerCase();

  const picked: Array<Product & { variants: ProductVariant[] }> = [];
  const pickedIds = new Set<string>();
  const pickedCategories = new Set<string>();

  const tryAdd = (
    candidates: Array<Product & { variants: ProductVariant[] }>,
    requireDistinctCategory: boolean
  ) => {
    for (const item of candidates) {
      if (picked.length >= limit) break;
      if (pickedIds.has(item.id)) continue;
      const cat = item.category.trim().toLowerCase();
      if (requireDistinctCategory && pickedCategories.has(cat)) continue;

      picked.push(item);
      pickedIds.add(item.id);
      pickedCategories.add(cat);
    }
  };

  const otherCategories = withVariants.filter(
    (p) => p.category.trim().toLowerCase() !== currentCatNorm
  );
  const otherCatSameMetal = otherCategories.filter(
    (p) => p.metalType.trim().toLowerCase() === metalNorm
  );

  // 1. Other categories + matching metal, distinct categories
  tryAdd(otherCatSameMetal, true);
  // 2. Other categories + any metal, distinct categories
  tryAdd(otherCategories, true);
  // 3. Other categories + matching metal (allow repeat category)
  tryAdd(otherCatSameMetal, false);
  // 4. Other categories + any metal
  tryAdd(otherCategories, false);
  // 5. Fallback to any remaining active products
  tryAdd(withVariants, false);

  return picked.slice(0, limit).map(enrichProduct);
}
