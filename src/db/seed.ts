import { config } from 'dotenv';

config({ path: '.env.local' });

import { count, eq, inArray } from 'drizzle-orm';
import type postgres from 'postgres';
import { getDb } from './index';
import { products, productVariants, type NewProduct, type NewProductVariant } from './schema';

const STITCH_IMAGES = {
  heroEditorialArch:
    'https://lh3.googleusercontent.com/aida/ALJJyrDinANXK16VK5_72SxfO8up9PHdUjWS4P0gW5ICTlWBpNFRerKcAbrS8UsJk9r8-ClzoQAlnRVSqwCuLt8wKy5hoQOVStyCHLiUQUOGDBZvNot2zB5PFzMfRlC-mZrjXP5fvcTaVGHjQAsvPiIA8aFemUkHt9AhdMAuxnqrVuEGkFnrfBkdI6Sx2A9R7HuCZNoX5zRtzNg0OZzlRcVgJK6jhfgiEo-nioiQfLnGcofRLwK0X2krY0C7pwIg1heo8dhiKufuqbDe',
  heroMedallionRing:
    'https://lh3.googleusercontent.com/aida/ALJJyrDgbvIr7KYMteyTTK0zrMTLsRhUmPtcjJU9v08JqHkvPoPuAx6yxCov6u-vBZaZS8FuffHDHZAaUtZwxXRydcP-TK6JW5CbirEQ7lLaPzJUEBeFeecinHxgvLecmUwLQHBWBjA9-cN8qBDGqcNEBzI8g1QfYlAGt-eLiY9DKysahKwetPP45XNC8ZI0OsawWXYVKLF-J2InBOzc26lMkLmc3VA5KKPJiqOvMdUXAuNHRpLZoYlFZ3qXTv2AnsssuRP2A1vOH74K',
  heroMedallionNecklace:
    'https://lh3.googleusercontent.com/aida/ALJJyrDBhBhpJJDSxsqa63gJ2aat1GGnnDjRPsPhG-JThuBvHsaLgwtBbG7veRMCZbNmIFpT-sFFCpgfz3xF8iGsr0yjLpz9y20fV34UGGy6o9iAA52maD7IMaGN5gJdiVlYVFh3u10XZTMC1pangG8Z4QcPOnpl1pu_UNoX7zxHBkjPX3814UF2gA0l-k25p0zXk7wHaIoyg7dgW0BSPNACYOKdqwGOyGgbkImjXiklb1KzmoJYwkpMcCe0oSC8g9B_ftHI12muizkY75-QjA',
  heroMedallionBracelet:
    'https://lh3.googleusercontent.com/aida/ALJJyrBa_omMiGeLOgonh_1pX_QFx1sXKOs36G-FhsaMtEbFaQd_V3ZzGQ2e43xR3GqZAxjYbolU1gWlP5CptmeSHioHgKXzwYX4J8rNk_Uq2vS0rvK-W5ejBzyrhj_tMhzvPAssEppMRm5Uqoa6J_0CVgEbZBqfBXcAo-lRtypnir3MEQgYXNGW-q-nifXFO9mZwsDLlT8zInblROHnAJJEwq1XOjnzKH4CKPa6doT_Deob1OKw0x8QURSwPJZwq8Ub57qcHDI5JnMkfgNZ',
  discoverRings:
    'https://lh3.googleusercontent.com/aida/ALJJyrBcSGXQS3Y-QFsY3bGpFki5NcD86HovQlY37UXpItRx4f65k10ro4RT9tITf6BpiaJGsz1omWr9Oefv_VGtEWnBAtwWSvcnP6clTMUQ6NOR_szWg8qF8VLuILbiXIUlviawPBss6BeJSXmozeJ52NVcKxl0hEwpS2q8-SkuqMOn2wJV-vKw5xOO4WVT74RIU45S1BAK65HNXnDOa5Sin2_BxB8P-CbxeXLyB9NufvXFjEahR6sw20VXt66OYdezutN9',
  discoverNecklaces:
    'https://lh3.googleusercontent.com/aida/ALJJyrCfDThZQJI6ufvCBKxn7FN-uojXQPhuJ6BDPt6fHmdvSemKZt5EKVylQAdG0DBc1kv3RpEvsJNb7E_gsywPTsl7DMaMiMXIhpUoYiNcWbas4jQF4-XSFl0GZQtCO7eToZeasSC6yaX0D8-Z69BNECVOkVJ39LwobSsFk8XpnUkB0sZZEi9Kpfyy8XWNvxQT48eu73aNtaW5ZQmbd7J0-73kvGmn6NS_cq0tcapCeR8ZjsQ_Pt6Hu4Vv8a2QBNA_Ff9JjCzH7Q',
  discoverEarrings:
    'https://lh3.googleusercontent.com/aida/ALJJyrDCawUa1-qYeRcyNNnS4ovmrVeUJ56cBsA7zT3706h3JRbQdaZTM64XCDAtlvA5dk6rTGhjfgBMfEKfKWHL4FskSY2yrLTIiFVFZ2mDPh6dAjCNGira6uVIc-79ITioUfEaMLaqFNtg6aG82zjyOtRlsgwtZ55eQaCstInL0paycVMyV0Vt2T7aSMGxq7E5xgZaHWwFCGeeACQK5l3OimmS_kG0XfQKQ_hvoSu9XjbwnCjU3zC8PJMe3hHl-gTWtvUbFcVsRA',
  ringAurora:
    'https://lh3.googleusercontent.com/aida/ALJJyrAN66GwgMKyx7Dlv68fNvmy9yo2reMo9q7xwf3kBlwHr1aFtjbv7lQ6QNoythP9pmuhtHJB-l8YFWlrG3jHbbjZvH0p0o1ijGMu4I9bsLtdi9ijllFfxZ_ngpZ_4N9akN50G8j3bz4Crn6esxosxyylIjLNG_j0j6sQ38dlW9PeG0LuS2_2sIgztN10tAP-TOo1CC7-9dLaSSQHic0GzXV0xI0ihpK8xuF61aQwVUC8UCUVLwvHQp1x5bEfGzbrNLM1vtwool1z',
  ringSignet:
    'https://lh3.googleusercontent.com/aida/ALJJyrC6pDa7gC1EIQtK1S76_kUsAhSGVwbe5pNPgMMLxW0af2dF2iUAb1QjRh3numqTYy7XUmYBivTb0MPUSQdpmF2-rTu-iJ2bM-JRIcy3D5X8upwWCxjEM1ULeJHaU1GswCjsVHHP10hy2Lt8ZV1DNjzjcS751tVrcJtagXdJkoPJJYkvs3MG2HMtyzAhNJEd2ItIZYaO8ibix6OJJvDCGKIVff8pgO9AvlkoNriJfyyPYF04ETK1qg3k8fK63E9_yom18_6HkLU',
  necklaceCeleste:
    'https://lh3.googleusercontent.com/aida/ALJJyrBtuZgYOIbyFCU7AwcXs1Dv2P-jxo_jI2zF9E7W0-KRy7MpRD4LSUfGsMj8kMsBdnXxQ4viRVfJfGlLHIT28AYj5NdQtkWoGxEJVdATF5euuZ4lj-u7_kEOuHagnzJPllsC2ZwXZ1IEIT0U5fn0LjmvPG6kqyKurpd4BrgBDAxAhdQp9FqIpo5iw1zIDnIUI43RuHTDwocIuQxnuyOfbrpkoUquYdNGYN6Wp1y6YrT06-3EbmPFseborQ1N7Yj4bCFmtZyNfijxrOR-jQ',
  necklacePearl:
    'https://lh3.googleusercontent.com/aida/ALJJyrA-G3_UovrAyfkJGj2RHOyx6HrtT0IInh3poPy_dQfnxCG4-RqnUjJEQsLLyLZ0pegpK0fi5ARMW-wTBWjcVkoTXYMHwOMZbw7F0wqG2CdFQtGtFqWDSzks4sNnHZdq0fjiuFOxA-81N52TdCT2pdpPD-h8Vb1s-s4vOgV6f2k8kWSFJ2YpXy0hHE5dyT_lbd0ybM6jF6aMDv50Au-GQgwiXonU8NVNTpdRm9UomkSANBVPtD9FJgh52KQOdWVBqx9JgkAUmI1_Cvc',
  earringHoops:
    'https://lh3.googleusercontent.com/aida/ALJJyrB2h546_gTGUU0GBGi1RLZlsLF0FO0FYMzWubc3KmmJfbeHruq3nVrJ6YRRNBMeZFhWzfBXu9krNOFi_ncDYJxH_-EXZFG7yDeWNadiTTPE5XqBR8MPIUDR6cL9OWzZf7H6wGF-KoABk0GBmKD-h7TMNM7vO8PODyb2SskkzE1YoS9v0FdB_HdahSGmeneb0myTnMlgtGmTgDx6kNFlFUabmSRL_t80ahANWMxIsIMih-u7oIVU_7sByA_vpz3n1bgeMK_XzI2F7z4',
  earringSapphire:
    'https://lh3.googleusercontent.com/aida/ALJJyrDRPBKx-ojvRf1il5WZSBq5ZUd5rs_Z9l6_-UbviLIHmTkChcrjFYoNCY3Jmk2tVgtpIB39aWbVxzZbetRH1G2jQROAczBP_40kfEbm7g74l6LNHt7zIjs3hu099wVOmL-XvU7sUTpNJFV-UIfiBfuKXaVQzaj97-_6ebLUe4rjRTG-lCIV1KiX2HwSb1Iv81MtHVgqwcinKpJaLqGKl6bXaww3kV0SsbSE5-0N41bnP7S0pr8gcTi202UqwIzFhnjuKxlkrYYpVS9Ls7s',
  braceletSerpentine:
    'https://lh3.googleusercontent.com/aida/ALJJyrCCjmGhA3adN5ZmYK7Y--9y1-bKiFg8E5aI96lAUOUaVE6zT_fCOWJclqKcsyT_Ns58jmmfRJwTAvOgh3qvcWD_r5mow9KzBKeeWxqFsn83uYFGnCGrMDaWSnXAXw87QfnyTmVrfn3d95R-QFYzfdzwQjQp-hSRXxGNv50KZgR0l83eooiH13FL1cIPsxoaXqPPnQ2WQE02tfj1oNBwtTwEv4fr-yEhbZNIQqEmSrVDAExEw876g8559HRwF-TvBQagKDjybT_FudNchgGDaT8',
  braceletTennis:
    'https://lh3.googleusercontent.com/aida/ALJJyrAe9_YXyydScpTT6aELUDP9SwvJKlp7z-12PQ7-y3lVvSj79TZY_LY6XVEfFjJt2HuNSfmwW0jagvjfC0SbthKg-qImMQLHB5Pb5IUe7KLnxyivhmoncZTTfIzMgI25E9a0Gm1deaYP39R7xgqRBjvllvOUKIIyHoOG2DihRoMlfWDWKHJInPjNsy-7u6cbWLbg59PxbQBzH_eqS8PhQpsFXn8D0bzB38COoC8aHIQnDUrq1BvyZFdlgxLtJJic3sejEF7079eyUXHvmQ',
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
