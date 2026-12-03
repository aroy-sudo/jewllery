'use server';

import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { and, asc, eq, ne } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { products, productVariants } from '@/db/schema';
import { assertAdminApi } from '@/lib/auth/admin';

export type ProductFormInput = {
  title: string;
  slug?: string;
  category: string;
  metalType: string;
  priceInRupees: number;
  description: string;
  careInstructions?: string;
  images: string[];
  isActive: boolean;
};

export type ProductActionState = {
  ok: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
  productId?: string;
  slug?: string;
};

const SLUG_FORMAT_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const productInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Title must be at least 2 characters.')
    .max(160, 'Title must be 160 characters or fewer.'),
  slug: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val ? val.toLowerCase() : '')),
  category: z.enum(['rings', 'necklaces', 'earrings', 'bracelets'], {
    error: 'Please choose rings, necklaces, earrings, or bracelets.',
  }),
  metalType: z
    .string()
    .trim()
    .min(2, 'Metal type is required.')
    .max(80, 'Metal type must be 80 characters or fewer.'),
  priceInRupees: z
    .number({ error: 'Please enter a valid price in INR.' })
    .finite('Please enter a valid price in INR.')
    .positive('Price must be greater than ₹0.')
    .max(10_000_000, 'Price exceeds allowed limit.'),
  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(4000, 'Description must be 4000 characters or fewer.'),
  careInstructions: z
    .string()
    .trim()
    .max(2000, 'Care instructions must be 2000 characters or fewer.')
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  images: z
    .array(
      z
        .string()
        .trim()
        .min(1, 'Image entry cannot be empty.')
        .refine((val) => !/\s/.test(val), 'Image URL/ID must not contain spaces.')
    )
    .min(1, 'Please add at least one product image.')
    .max(12, 'Maximum of 12 images allowed.'),
  isActive: z.boolean().default(true),
});

const productIdSchema = z.string().uuid('Invalid product ID.');
const nextActiveSchema = z.boolean();

function slugifyTitle(title: string): string {
  const normalized = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || 'jewellery-piece';
}

function buildPrimarySku(slug: string): string {
  const base =
    slug
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 8) || 'PIECE';
  const suffix = crypto.randomUUID().slice(0, 4).toUpperCase();
  return `AUR-${base}-${suffix}`;
}

function mapZodIssues(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

export async function createProduct(
  input: ProductFormInput
): Promise<ProductActionState> {
  await assertAdminApi();

  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message || 'Please review highlighted fields.',
      fieldErrors: mapZodIssues(parsed.error),
    };
  }

  const data = parsed.data;
  const resolvedSlug =
    data.slug && data.slug.length > 0 ? data.slug : slugifyTitle(data.title);

  if (!SLUG_FORMAT_REGEX.test(resolvedSlug)) {
    return {
      ok: false,
      error: 'Slug may only contain lowercase letters, numbers, and hyphens.',
      fieldErrors: {
        slug: 'Use lowercase letters, numbers, and hyphens only (e.g., solis-signet-ring).',
      },
    };
  }

  const priceInPaise = Math.round(data.priceInRupees * 100);
  const db = getDb();

  const existingWithSlug = await db.query.products.findFirst({
    where: eq(products.slug, resolvedSlug),
    columns: { id: true },
  });

  if (existingWithSlug) {
    return {
      ok: false,
      error: 'A product with this URL slug already exists.',
      fieldErrors: {
        slug: 'This URL slug is already in use. Please choose a different slug.',
      },
    };
  }

  try {
    const created = await db.transaction(async (tx) => {
      const [insertedProduct] = await tx
        .insert(products)
        .values({
          title: data.title,
          slug: resolvedSlug,
          category: data.category,
          metalType: data.metalType,
          description: data.description,
          careInstructions: data.careInstructions,
          images: data.images,
          isActive: data.isActive,
        })
        .returning({ id: products.id, slug: products.slug });

      await tx.insert(productVariants).values({
        productId: insertedProduct.id,
        sku: buildPrimarySku(insertedProduct.slug),
        finish: data.metalType,
        size: null,
        priceInPaise,
        stockCount: 99,
      });

      return insertedProduct;
    });

    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath('/admin');
    revalidatePath('/admin/products');

    return {
      ok: true,
      productId: created.id,
      slug: created.slug,
    };
  } catch (err) {
    console.error('createProduct failed:', err);
    return {
      ok: false,
      error: 'Unable to create product right now. Please try again.',
    };
  }
}

export async function updateProduct(
  productId: string,
  input: ProductFormInput
): Promise<ProductActionState> {
  await assertAdminApi();

  const idCheck = productIdSchema.safeParse(productId);
  if (!idCheck.success) {
    return { ok: false, error: 'Invalid product ID.' };
  }

  const parsed = productInputSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message || 'Please review highlighted fields.',
      fieldErrors: mapZodIssues(parsed.error),
    };
  }

  const data = parsed.data;
  const newSlug =
    data.slug && data.slug.length > 0 ? data.slug : slugifyTitle(data.title);

  if (!SLUG_FORMAT_REGEX.test(newSlug)) {
    return {
      ok: false,
      error: 'Slug may only contain lowercase letters, numbers, and hyphens.',
      fieldErrors: {
        slug: 'Use lowercase letters, numbers, and hyphens only (e.g., solis-signet-ring).',
      },
    };
  }

  const priceInPaise = Math.round(data.priceInRupees * 100);
  const db = getDb();

  const slugCollision = await db.query.products.findFirst({
    where: and(eq(products.slug, newSlug), ne(products.id, idCheck.data)),
    columns: { id: true },
  });

  if (slugCollision) {
    return {
      ok: false,
      error: 'Another product is already using this URL slug.',
      fieldErrors: {
        slug: 'This URL slug belongs to another product.',
      },
    };
  }

  try {
    const oldSlug = await db.transaction(async (tx) => {
      const existingProduct = await tx.query.products.findFirst({
        where: eq(products.id, idCheck.data),
        with: {
          variants: {
            orderBy: [asc(productVariants.createdAt)],
          },
        },
      });

      if (!existingProduct) {
        return null;
      }

      await tx
        .update(products)
        .set({
          title: data.title,
          slug: newSlug,
          category: data.category,
          metalType: data.metalType,
          description: data.description,
          careInstructions: data.careInstructions,
          images: data.images,
          isActive: data.isActive,
          updatedAt: new Date(),
        })
        .where(eq(products.id, existingProduct.id));

      const primaryVariant = existingProduct.variants[0];
      if (primaryVariant) {
        await tx
          .update(productVariants)
          .set({
            priceInPaise,
            finish: data.metalType,
          })
          .where(eq(productVariants.id, primaryVariant.id));
      } else {
        await tx.insert(productVariants).values({
          productId: existingProduct.id,
          sku: buildPrimarySku(newSlug),
          finish: data.metalType,
          size: null,
          priceInPaise,
          stockCount: 99,
        });
      }

      return existingProduct.slug;
    });

    if (oldSlug === null) {
      return { ok: false, error: 'Product not found.' };
    }

    revalidatePath('/');
    revalidatePath('/shop');
    revalidatePath(`/products/${oldSlug}`);
    revalidatePath(`/products/${newSlug}`);
    revalidatePath('/admin');
    revalidatePath('/admin/products');
    revalidatePath(`/admin/products/${idCheck.data}/edit`);

    return {
      ok: true,
      productId: idCheck.data,
      slug: newSlug,
    };
  } catch (err) {
    console.error('updateProduct failed:', err);
    return {
      ok: false,
      error: 'Unable to update product right now. Please try again.',
    };
  }
}

export async function toggleProductActive(
  productId: string,
  nextActive: boolean
): Promise<{ ok: boolean; isActive?: boolean; error?: string }> {
  await assertAdminApi();

  const idCheck = productIdSchema.safeParse(productId);
  if (!idCheck.success) {
    return { ok: false, error: 'Invalid product ID.' };
  }

  const activeCheck = nextActiveSchema.safeParse(nextActive);
  if (!activeCheck.success) {
    return { ok: false, error: 'Invalid active state.' };
  }

  const db = getDb();
  const [updated] = await db
    .update(products)
    .set({
      isActive: activeCheck.data,
      updatedAt: new Date(),
    })
    .where(eq(products.id, idCheck.data))
    .returning({ id: products.id, slug: products.slug, isActive: products.isActive });

  if (!updated) {
    return { ok: false, error: 'Product not found.' };
  }

  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath(`/products/${updated.slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/products');

  return { ok: true, isActive: updated.isActive };
}

export async function deleteProduct(
  productId: string
): Promise<{ ok: boolean; error?: string }> {
  await assertAdminApi();

  const idCheck = productIdSchema.safeParse(productId);
  if (!idCheck.success) {
    return { ok: false, error: 'Invalid product ID.' };
  }

  const db = getDb();
  const [deleted] = await db
    .delete(products)
    .where(eq(products.id, idCheck.data))
    .returning({ id: products.id, slug: products.slug });

  if (!deleted) {
    return { ok: false, error: 'Product not found.' };
  }

  revalidatePath('/');
  revalidatePath('/shop');
  revalidatePath(`/products/${deleted.slug}`);
  revalidatePath('/admin');
  revalidatePath('/admin/products');

  return { ok: true };
}
