'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, Loader2 } from 'lucide-react';
import { useState, useTransition, type FormEvent } from 'react';
import {
  createProduct,
  updateProduct,
  type ProductFormInput,
} from '@/app/admin/products/actions';
import { JewelryUploader } from '@/components/cloudinary/JewelryUploader';
import { formatINR } from '@/lib/format';

const CATEGORY_OPTIONS = [
  { value: 'rings', label: 'Rings' },
  { value: 'necklaces', label: 'Necklaces' },
  { value: 'earrings', label: 'Earrings' },
  { value: 'bracelets', label: 'Bracelets' },
];

const METAL_TYPE_OPTIONS = [
  '18K Gold Plated',
  '925 Sterling Silver',
  'Rose Gold Vermeil',
];

function slugifyClient(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export type ProductFormInitialData = {
  id: string;
  title: string;
  slug: string;
  category: string;
  metalType: string;
  priceInRupees: number;
  description: string;
  careInstructions: string;
  images: string[];
  isActive: boolean;
};

type ProductFormProps = {
  mode: 'create' | 'edit';
  initialData?: ProductFormInitialData;
};

export function ProductForm({ mode, initialData }: ProductFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialData?.title ?? '');
  const [slug, setSlug] = useState(initialData?.slug ?? '');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(
    Boolean(mode === 'edit' || initialData?.slug)
  );
  const [category, setCategory] = useState(initialData?.category ?? 'rings');
  const [metalType, setMetalType] = useState(
    initialData?.metalType ?? '18K Gold Plated'
  );
  const [priceInput, setPriceInput] = useState(
    initialData && initialData.priceInRupees > 0
      ? String(initialData.priceInRupees)
      : ''
  );
  const [description, setDescription] = useState(
    initialData?.description ?? ''
  );
  const [careInstructions, setCareInstructions] = useState(
    initialData?.careInstructions ?? ''
  );
  const [images, setImages] = useState<string[]>(initialData?.images ?? []);
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const metalOptions = METAL_TYPE_OPTIONS.includes(metalType)
    ? METAL_TYPE_OPTIONS
    : [metalType, ...METAL_TYPE_OPTIONS];

  const numericPrice = Number(priceInput);
  const formattedPricePreview =
    Number.isFinite(numericPrice) && numericPrice > 0
      ? formatINR(Math.round(numericPrice * 100))
      : null;

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (mode === 'create' && !slugManuallyEdited) {
      setSlug(slugifyClient(nextTitle));
    }
  }

  function handleSlugChange(nextSlug: string) {
    setSlugManuallyEdited(nextSlug.trim().length > 0);
    setSlug(nextSlug.toLowerCase());
  }

  function handleImagesChange(nextImages: string[]) {
    setImages(nextImages);
    if (nextImages.length > 0 && fieldErrors.images) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.images;
        return next;
      });
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const nextFieldErrors: Record<string, string> = {};
    if (title.trim().length < 2) {
      nextFieldErrors.title = 'Title must be at least 2 characters.';
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      nextFieldErrors.priceInRupees =
        'Enter a valid positive price in ₹ (e.g., 2499).';
    }
    if (description.trim().length < 1) {
      nextFieldErrors.description = 'Description is required.';
    }
    if (images.length < 1) {
      nextFieldErrors.images = 'Please upload or add at least one product image.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setFormError('Please review the highlighted fields before saving.');
      return;
    }

    const payload: ProductFormInput = {
      title: title.trim(),
      slug: slug.trim(),
      category,
      metalType: metalType.trim(),
      priceInRupees: numericPrice,
      description: description.trim(),
      careInstructions: careInstructions.trim(),
      images,
      isActive,
    };

    startTransition(async () => {
      try {
        const result =
          mode === 'create'
            ? await createProduct(payload)
            : await updateProduct(initialData!.id, payload);

        if (!result.ok) {
          setFormError(result.error || 'Could not save product.');
          setFieldErrors(result.fieldErrors ?? {});
          return;
        }

        router.push('/admin/products');
        router.refresh();
      } catch (err) {
        setFormError(
          err instanceof Error
            ? err.message
            : 'Unable to save product right now. Please try again.'
        );
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 flex flex-col gap-7"
    >
      {formError && (
        <div
          role="alert"
          className="rounded-lg border border-light-error/30 bg-light-error/8 px-4 py-3 flex items-start gap-3 text-light-error"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-body text-body-md">{formError}</p>
        </div>
      )}

      {/* Core Metadata */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="product-title"
            className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
          >
            Title <span className="text-light-error">*</span>
          </label>
          <input
            id="product-title"
            type="text"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g., Solis Signet Ring"
            className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
          {fieldErrors.title && (
            <p className="font-body text-body-md text-light-error">
              {fieldErrors.title}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="product-slug"
            className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
          >
            URL Slug
          </label>
          <input
            id="product-slug"
            type="text"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="auto-generated-from-title"
            className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-mono text-base sm:text-mono-sm text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
          <p className="font-mono text-[11px] text-light-on-surface-variant">
            Storefront URL: /products/{slug || 'your-slug'}
          </p>
          {fieldErrors.slug && (
            <p className="font-body text-body-md text-light-error">
              {fieldErrors.slug}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="product-category"
            className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
          >
            Category <span className="text-light-error">*</span>
          </label>
          <select
            id="product-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-base sm:text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {fieldErrors.category && (
            <p className="font-body text-body-md text-light-error">
              {fieldErrors.category}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <label
            htmlFor="product-metal"
            className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
          >
            Metal Type <span className="text-light-error">*</span>
          </label>
          <select
            id="product-metal"
            value={metalType}
            onChange={(e) => setMetalType(e.target.value)}
            className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-base sm:text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          >
            {metalOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {fieldErrors.metalType && (
            <p className="font-body text-body-md text-light-error">
              {fieldErrors.metalType}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 md:col-span-2 max-w-sm">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="product-price"
              className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
            >
              Price (₹) <span className="text-light-error">*</span>
            </label>
            {formattedPricePreview && (
              <span className="inline-flex items-center rounded-full bg-sand-surface/45 px-3 py-0.5 font-mono text-mono-sm text-light-on-surface tabular-nums">
                {formattedPricePreview}
              </span>
            )}
          </div>
          <input
            id="product-price"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            required
            value={priceInput}
            onChange={(e) => setPriceInput(e.target.value)}
            placeholder="2499"
            className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-mono text-base sm:text-mono-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
          {fieldErrors.priceInRupees && (
            <p className="font-body text-body-md text-light-error">
              {fieldErrors.priceInRupees}
            </p>
          )}
        </div>
      </div>

      {/* Description & Care */}
      <div className="flex flex-col gap-2">
        <label
          htmlFor="product-description"
          className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
        >
          Description <span className="text-light-error">*</span>
        </label>
        <textarea
          id="product-description"
          rows={4}
          required
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Craftsmanship narrative, gemstone details, and proportions..."
          className="rounded-lg border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        />
        {fieldErrors.description && (
          <p className="font-body text-body-md text-light-error">
            {fieldErrors.description}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="product-care"
          className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
        >
          Care Instructions
        </label>
        <textarea
          id="product-care"
          rows={3}
          value={careInstructions}
          onChange={(e) => setCareInstructions(e.target.value)}
          placeholder="e.g., Wipe gently with a dry microfiber cloth after wear..."
          className="rounded-lg border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
        />
        {fieldErrors.careInstructions && (
          <p className="font-body text-body-md text-light-error">
            {fieldErrors.careInstructions}
          </p>
        )}
      </div>

      {/* Cloudinary Photography Uploader */}
      <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-5 flex flex-col gap-4">
        <div>
          <h2 className="font-title text-title-md text-light-on-surface">
            Product Images <span className="text-light-error">*</span>
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Upload JPEG, PNG, or WebP imagery to Cloudinary or paste existing URLs. The first image is used as the primary catalogue lead.
          </p>
        </div>

        <JewelryUploader
          value={images}
          onChange={handleImagesChange}
          maxImages={6}
          disabled={isPending}
        />

        {fieldErrors.images && (
          <p className="font-body text-body-md text-light-error">
            {fieldErrors.images}
          </p>
        )}
      </div>

      {/* Active Visibility */}
      <label className="flex items-start gap-3 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-3.5 cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-light-outline accent-light-primary"
        />
        <span className="flex flex-col">
          <span className="font-label text-label-lg text-light-on-surface">
            Active on storefront
          </span>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Uncheck to keep this piece hidden from the public shop catalogue.
          </span>
        </span>
      </label>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-light-outline-variant">
        <Link
          href="/admin/products"
          className="inline-flex items-center justify-center rounded-full border border-light-outline-variant px-6 py-3 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors"
        >
          Cancel
        </Link>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-8 py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-60"
        >
          {isPending && (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isPending
              ? mode === 'create'
                ? 'Creating Piece...'
                : 'Saving Changes...'
              : mode === 'create'
                ? 'Create Piece'
                : 'Save Changes'}
          </span>
        </button>
      </div>
    </form>
  );
}
