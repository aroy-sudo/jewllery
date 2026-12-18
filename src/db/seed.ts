import { config } from 'dotenv';

config({ path: '.env.local' });

import { count, eq, inArray } from 'drizzle-orm';
import type postgres from 'postgres';
import { getDb } from './index';
import { products, productVariants, type NewProduct, type NewProductVariant } from './schema';

const STITCH_IMAGES = {
  heroEditorialArch: 'aurelia/catalog/hero-editorial-arch',
  heroMedallionRing: 'aurelia/catalog/hero-medallion-ring',
  heroMedallionNecklace: 'aurelia/catalog/hero-medallion-necklace',
  heroMedallionBracelet: 'aurelia/catalog/hero-medallion-bracelet',
  discoverRings: 'aurelia/catalog/discover-rings',
  discoverNecklaces: 'aurelia/catalog/discover-necklaces',
  discoverEarrings: 'aurelia/catalog/discover-earrings',
  ringAurora: 'aurelia/catalog/ring-aurora',
  ringSignet: 'aurelia/catalog/ring-signet',
  necklaceCeleste: 'aurelia/catalog/necklace-celeste',
  necklacePearl: 'aurelia/catalog/necklace-pearl',
  earringHoops: 'aurelia/catalog/earring-hoops',
  earringSapphire: 'aurelia/catalog/earring-sapphire',
  braceletSerpentine: 'aurelia/catalog/bracelet-serpentine',
  braceletTennis: 'aurelia/catalog/bracelet-tennis',
};

type SeedVariantInput = Omit<NewProductVariant, 'id' | 'productId' | 'createdAt'>;

type SeedProductInput = Omit<NewProduct, 'id' | 'createdAt' | 'updatedAt'> & {
  variants: SeedVariantInput[];
};

const SEED_CATALOG: SeedProductInput[] = [
  // Rings (3)
  {
    slug: 'solis-signet-ring',
    title: 'Solis Signet Ring',
    description:
      'A sleek, low-profile oval signet crafted for everyday stacking or a bold solo statement.',
    category: 'rings',
    metalType: '18K Gold Plated',
    careInstructions:
      'Wipe gently with a dry microfiber cloth after wear. Avoid direct contact with perfumes and lotions.',
    images: [STITCH_IMAGES.ringSignet, STITCH_IMAGES.discoverRings],
    isActive: true,
    variants: [
      {
        sku: 'AUR-RNG-SOL-18KG-S6',
        size: '6',
        finish: '18K Gold Plated',
        priceInPaise: 249900,
        stockCount: 14,
      },
      {
        sku: 'AUR-RNG-SOL-18KG-S7',
        size: '7',
        finish: '18K Gold Plated',
        priceInPaise: 249900,
        stockCount: 9,
      },
      {
        sku: 'AUR-RNG-SOL-18KG-S8',
        size: '8',
        finish: '18K Gold Plated',
        priceInPaise: 249900,
        stockCount: 0, // Out-of-stock test variant
      },
    ],
  },
  {
    slug: 'noor-pave-band',
    title: 'Noor Pavé Eternity Band',
    description:
      'Delicate hand-set cubic zirconia stones wrap halfway around a sculpted vermeil band for effortless brilliance.',
    category: 'rings',
    metalType: 'Rose Gold Vermeil',
    careInstructions:
      'Store individually in the velvet pouch provided. Remove before swimming or showering.',
    images: [STITCH_IMAGES.ringAurora, STITCH_IMAGES.heroMedallionRing],
    isActive: true,
    variants: [
      {
        sku: 'AUR-RNG-NOR-RGV-S6',
        size: '6',
        finish: 'Rose Gold Vermeil',
        priceInPaise: 329900,
        stockCount: 11,
      },
      {
        sku: 'AUR-RNG-NOR-RGV-S7',
        size: '7',
        finish: 'Rose Gold Vermeil',
        priceInPaise: 329900,
        stockCount: 6,
      },
    ],
  },
  {
    slug: 'kora-twisted-dome-ring',
    title: 'Kora Twisted Dome Ring',
    description:
      'Braided architectural curves cast in solid sterling silver with a mirror-polished finish.',
    category: 'rings',
    metalType: '925 Sterling Silver',
    careInstructions:
      'Polish occasionally with a sterling silver cloth and keep away from excess humidity.',
    images: [
      STITCH_IMAGES.heroMedallionRing,
      STITCH_IMAGES.discoverRings,
      STITCH_IMAGES.heroEditorialArch,
    ],
    isActive: true,
    variants: [
      {
        sku: 'AUR-RNG-KOR-SS-S6',
        size: '6',
        finish: '925 Sterling Silver',
        priceInPaise: 279900,
        stockCount: 10,
      },
      {
        sku: 'AUR-RNG-KOR-SS-S7',
        size: '7',
        finish: '925 Sterling Silver',
        priceInPaise: 279900,
        stockCount: 8,
      },
      {
        sku: 'AUR-RNG-KOR-18KG-S7',
        size: '7',
        finish: '18K Gold Plated',
        priceInPaise: 299900,
        stockCount: 5,
      },
    ],
  },

  // Necklaces (2)
  {
    slug: 'alya-herringbone-chain',
    title: 'Alya Herringbone Chain',
    description:
      'Fluid, flat-lying links designed to catch warm candlelight along the collarbone.',
    category: 'necklaces',
    metalType: '18K Gold Plated',
    careInstructions:
      'Lay flat when storing to preserve the herringbone drape; never fold or kink the links.',
    images: [STITCH_IMAGES.heroMedallionNecklace, STITCH_IMAGES.discoverNecklaces],
    isActive: true,
    variants: [
      {
        sku: 'AUR-NCK-ALY-18KG-16',
        size: '16 in',
        finish: '18K Gold Plated',
        priceInPaise: 449900,
        stockCount: 12,
      },
      {
        sku: 'AUR-NCK-ALY-18KG-18',
        size: '18 in',
        finish: '18K Gold Plated',
        priceInPaise: 499900,
        stockCount: 7,
      },
      {
        sku: 'AUR-NCK-ALY-SS-16',
        size: '16 in',
        finish: '925 Sterling Silver',
        priceInPaise: 419900,
        stockCount: 0, // Out-of-stock test variant
      },
    ],
  },
  {
    slug: 'tara-freshwater-pearl-pendant',
    title: 'Tara Freshwater Pearl Pendant',
    description:
      'A hand-selected baroque freshwater pearl suspended from an ultra-fine box chain.',
    category: 'necklaces',
    metalType: '18K Gold Plated',
    careInstructions:
      'Put pearl jewelry on last after skincare and fragrance; wipe gently with a damp soft cloth.',
    images: [STITCH_IMAGES.necklacePearl, STITCH_IMAGES.necklaceCeleste],
    isActive: true,
    variants: [
      {
        sku: 'AUR-NCK-TAR-18KG-16',
        size: '16 in',
        finish: '18K Gold Plated',
        priceInPaise: 389900,
        stockCount: 15,
      },
      {
        sku: 'AUR-NCK-TAR-RGV-18',
        size: '18 in',
        finish: 'Rose Gold Vermeil',
        priceInPaise: 419900,
        stockCount: 4,
      },
    ],
  },

  // Earrings (2)
  {
    slug: 'vera-sculpted-huggies',
    title: 'Vera Sculpted Huggies',
    description:
      'Featherlight tapered hoops with a seamless click-clasp closure for all-day comfort.',
    category: 'earrings',
    metalType: '18K Gold Plated',
    careInstructions:
      'Clean clasps periodically with a dry soft brush and store closed in an airtight pouch.',
    images: [STITCH_IMAGES.earringHoops, STITCH_IMAGES.discoverEarrings],
    isActive: true,
    variants: [
      {
        sku: 'AUR-EAR-VER-18KG-OS',
        size: null,
        finish: '18K Gold Plated',
        priceInPaise: 199900,
        stockCount: 22,
      },
      {
        sku: 'AUR-EAR-VER-SS-OS',
        size: null,
        finish: '925 Sterling Silver',
        priceInPaise: 189900,
        stockCount: 16,
      },
      {
        sku: 'AUR-EAR-VER-RGV-OS',
        size: null,
        finish: 'Rose Gold Vermeil',
        priceInPaise: 219900,
        stockCount: 0, // Out-of-stock test variant
      },
    ],
  },
  {
    slug: 'meera-teardrop-studs',
    title: 'Meera Teardrop Studs',
    description:
      'Minimalist pear-cut cubic zirconia studs framed in a warm bezel setting.',
    category: 'earrings',
    metalType: '925 Sterling Silver',
    careInstructions:
      'Wipe posts with rubbing alcohol occasionally and keep away from hairspray.',
    images: [STITCH_IMAGES.earringSapphire, STITCH_IMAGES.discoverEarrings],
    isActive: true,
    variants: [
      {
        sku: 'AUR-EAR-MEE-SS-OS',
        size: null,
        finish: '925 Sterling Silver',
        priceInPaise: 169900,
        stockCount: 18,
      },
      {
        sku: 'AUR-EAR-MEE-18KG-OS',
        size: null,
        finish: '18K Gold Plated',
        priceInPaise: 189900,
        stockCount: 11,
      },
    ],
  },

  // Bracelets (2)
  {
    slug: 'zara-paperclip-link-bracelet',
    title: 'Zara Paperclip Link Bracelet',
    description:
      'Elongated oval links with a custom toggle clasp, made for effortless wrist stacking.',
    category: 'bracelets',
    metalType: '18K Gold Plated',
    careInstructions:
      'Remove before workouts or household chores to prevent surface scratches.',
    images: [STITCH_IMAGES.heroMedallionBracelet, STITCH_IMAGES.braceletSerpentine],
    isActive: true,
    variants: [
      {
        sku: 'AUR-BRC-ZAR-18KG-SM',
        size: 'S/M',
        finish: '18K Gold Plated',
        priceInPaise: 299900,
        stockCount: 13,
      },
      {
        sku: 'AUR-BRC-ZAR-18KG-ML',
        size: 'M/L',
        finish: '18K Gold Plated',
        priceInPaise: 299900,
        stockCount: 7,
      },
      {
        sku: 'AUR-BRC-ZAR-SS-SM',
        size: 'S/M',
        finish: '925 Sterling Silver',
        priceInPaise: 279900,
        stockCount: 9,
      },
    ],
  },
  {
    slug: 'riva-bezel-tennis-bracelet',
    title: 'Riva Bezel Tennis Bracelet',
    description:
      'A continuous line of bezel-set baguette stones engineered to resist snagging on knits and silk.',
    category: 'bracelets',
    metalType: 'Rose Gold Vermeil',
    careInstructions:
      'Gently clean with warm water and mild soap using a soft brush, then pat dry completely.',
    images: [STITCH_IMAGES.braceletTennis, STITCH_IMAGES.heroMedallionBracelet],
    isActive: true,
    variants: [
      {
        sku: 'AUR-BRC-RIV-RGV-SM',
        size: 'S/M',
        finish: 'Rose Gold Vermeil',
        priceInPaise: 549900,
        stockCount: 6,
      },
      {
        sku: 'AUR-BRC-RIV-18KG-ML',
        size: 'M/L',
        finish: '18K Gold Plated',
        priceInPaise: 549900,
        stockCount: 5,
      },
    ],
  },
];

async function seed() {
  const db = getDb();

  const productValues: NewProduct[] = SEED_CATALOG.map(
    ({ variants: _variants, ...product }) => product
  );

  await db
    .insert(products)
    .values(productValues)
    .onConflictDoNothing({ target: products.slug });

  for (const item of SEED_CATALOG) {
    await db
      .update(products)
      .set({ images: item.images, updatedAt: new Date() })
      .where(eq(products.slug, item.slug));
  }

  const seededSlugs = SEED_CATALOG.map((item) => item.slug);
  const existingProducts = await db
    .select({ id: products.id, slug: products.slug })
    .from(products)
    .where(inArray(products.slug, seededSlugs));

  const productIdBySlug = new Map(existingProducts.map((row) => [row.slug, row.id]));

  const variantValues: NewProductVariant[] = [];
  for (const item of SEED_CATALOG) {
    const productId = productIdBySlug.get(item.slug);
    if (!productId) {
      throw new Error(`Missing product row after insert for slug "${item.slug}"`);
    }

    for (const variant of item.variants) {
      variantValues.push({
        productId,
        sku: variant.sku,
        size: variant.size ?? null,
        finish: variant.finish,
        priceInPaise: variant.priceInPaise,
        stockCount: variant.stockCount,
      });
    }
  }

  await db
    .insert(productVariants)
    .values(variantValues)
    .onConflictDoNothing({ target: productVariants.sku });

  const [{ total: productsCount }] = await db.select({ total: count() }).from(products);
  const [{ total: variantsCount }] = await db
    .select({ total: count() })
    .from(productVariants);

  console.log(`Seed complete. Total products: ${productsCount}, total product_variants: ${variantsCount}`);
}

async function main() {
  let exitCode = 0;
  try {
    await seed();
  } catch (error) {
    console.error('Database seed failed:', error);
    exitCode = 1;
  } finally {
    const globalForDb = globalThis as unknown as {
      postgresClient?: postgres.Sql;
    };
    if (globalForDb.postgresClient) {
      await globalForDb.postgresClient.end({ timeout: 5 });
    }
    process.exit(exitCode);
  }
}

void main();
