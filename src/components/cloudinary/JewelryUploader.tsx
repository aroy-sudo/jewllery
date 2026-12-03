'use client';

import {
  ChevronLeft,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';

type JewelryUploaderProps = {
  value: string[];
  onChange: (next: string[]) => void;
  maxImages?: number;
  disabled?: boolean;
};

type SignResponse = {
  signature: string;
  timestamp: number;
  folder: string;
  cloudName: string;
  apiKey: string;
  error?: string;
};

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

export function JewelryUploader({
  value,
  onChange,
  maxImages = 6,
  disabled = false,
}: JewelryUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [uploadingCount, setUploadingCount] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const isUploading = uploadingCount !== null;
  const remainingSlots = Math.max(0, maxImages - value.length);

  async function handleFilesChange(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;

    setError(null);

    if (remainingSlots <= 0) {
      setError(`Maximum of ${maxImages} images reached.`);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    const selectedFiles = Array.from(fileList).slice(0, remainingSlots);
    if (fileList.length > remainingSlots) {
      setError(
        `Only ${remainingSlots} additional ${remainingSlots === 1 ? 'image' : 'images'} can be added (max ${maxImages}).`
      );
    }

    let nextImages = [...value];
    setUploadingCount({ current: 1, total: selectedFiles.length });

    try {
      for (let i = 0; i < selectedFiles.length; i += 1) {
        const file = selectedFiles[i];
        setUploadingCount({ current: i + 1, total: selectedFiles.length });

        if (!ACCEPTED_TYPES.has(file.type)) {
          throw new Error(
            `"${file.name}" must be a JPEG, PNG, or WebP image.`
          );
        }

        if (file.size > MAX_FILE_BYTES) {
          throw new Error(`"${file.name}" exceeds the 10 MB file size limit.`);
        }

        const signRes = await fetch('/api/cloudinary/sign', {
          method: 'POST',
        });
        const signData = (await signRes.json()) as SignResponse;

        if (!signRes.ok) {
          throw new Error(
            signData.error || 'Could not authorize Cloudinary upload.'
          );
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('api_key', signData.apiKey);
        formData.append('timestamp', String(signData.timestamp));
        formData.append('signature', signData.signature);
        formData.append('folder', signData.folder);

        const uploadRes = await fetch(
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/image/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        const uploadData = (await uploadRes.json()) as {
          public_id?: string;
          secure_url?: string;
          error?: { message?: string };
        };

        const assetId = uploadData.public_id || uploadData.secure_url;
        if (!uploadRes.ok || !assetId) {
          throw new Error(
            uploadData.error?.message ||
              `Failed to upload "${file.name}" to Cloudinary.`
          );
        }

        if (!nextImages.includes(assetId)) {
          nextImages = [...nextImages, assetId];
          onChange(nextImages);
        }
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to upload image right now.'
      );
    } finally {
      setUploadingCount(null);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  }

  function handleMoveLeft(index: number) {
    if (index <= 0 || index >= value.length) return;
    const next = [...value];
    const target = next[index];
    next[index] = next[index - 1];
    next[index - 1] = target;
    onChange(next);
  }

  function handleSetPrimary(index: number) {
    if (index <= 0 || index >= value.length) return;
    const target = value[index];
    const next = [target, ...value.filter((_, idx) => idx !== index)];
    onChange(next);
  }

  function handleRemove(index: number) {
    onChange(value.filter((_, idx) => idx !== index));
  }

  function handleAddPastedUrl() {
    setError(null);
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    if (value.length >= maxImages) {
      setError(`Maximum of ${maxImages} images allowed.`);
      return;
    }

    if (/\s/.test(trimmed)) {
      setError('Image URL or public ID cannot contain spaces.');
      return;
    }

    if (
      trimmed.startsWith('http://') ||
      trimmed.startsWith('https://') ||
      trimmed.startsWith('/') ||
      /^[a-zA-Z0-9/_-]+$/.test(trimmed)
    ) {
      if (!value.includes(trimmed)) {
        onChange([...value, trimmed]);
      }
      setUrlInput('');
      return;
    }

    setError('Enter a valid https:// URL, / path, or Cloudinary public ID.');
  }

  return (
    <div className="flex flex-col gap-4">
      <input
        id={inputId}
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={disabled || isUploading || remainingSlots === 0}
        onChange={(e) => {
          void handleFilesChange(e.target.files);
        }}
        className="sr-only"
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={disabled || isUploading || remainingSlots === 0}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>
                  Uploading {uploadingCount.current} of {uploadingCount.total}...
                </span>
              </>
            ) : (
              <>
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>Upload Images</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={disabled}
            aria-expanded={urlOpen}
            onClick={() => setUrlOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors disabled:opacity-60"
          >
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Or paste image URL</span>
          </button>
        </div>

        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {value.length} / {maxImages} images
        </span>
      </div>

      {urlOpen && (
        <div className="flex flex-col sm:flex-row gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-3">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddPastedUrl();
              }
            }}
            placeholder="https://... or aurelia/products/..."
            aria-label="Paste image URL or Cloudinary public ID"
            className="flex-1 min-h-11 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none"
          />
          <button
            type="button"
            disabled={disabled || !urlInput.trim() || remainingSlots === 0}
            onClick={handleAddPastedUrl}
            className="min-h-11 inline-flex items-center justify-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add URL</span>
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="font-body text-body-md text-light-error">
          {error}
        </p>
      )}

      {value.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {value.map((src, index) => (
            <div
              key={`${src}-${index}`}
              className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col"
            >
              <div className="relative aspect-square bg-light-surface-container-low">
                <JewelryImage
                  src={src}
                  alt={`Product image ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute bottom-2 left-2 rounded-full bg-light-primary text-light-on-primary px-2.5 py-0.5 font-label text-label-sm uppercase tracking-wider">
                    Primary
                  </span>
                )}
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRemove(index)}
                  aria-label={`Remove image ${index + 1}`}
                  title="Remove image"
                  className="absolute top-2 right-2 w-7 h-7 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-on-surface flex items-center justify-center hover:border-light-error hover:text-light-error transition-colors disabled:opacity-50"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="p-2 border-t border-light-outline-variant flex items-center justify-between gap-1 bg-light-surface-container-lowest">
                {index === 0 ? (
                  <span className="font-label text-label-sm uppercase tracking-wider text-light-secondary">
                    Lead Image
                  </span>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleMoveLeft(index)}
                      aria-label={`Move image ${index + 1} left`}
                      title="Move left"
                      className="inline-flex items-center gap-0.5 rounded px-1.5 py-1 font-label text-label-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors disabled:opacity-50"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Left</span>
                    </button>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => handleSetPrimary(index)}
                      aria-label={`Set image ${index + 1} as primary`}
                      title="Set as primary image"
                      className="inline-flex items-center gap-1 rounded px-1.5 py-1 font-label text-label-sm text-light-primary hover:bg-light-primary/10 transition-colors disabled:opacity-50"
                    >
                      <Star className="w-3 h-3" aria-hidden="true" />
                      <span>Primary</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="font-body text-body-md text-light-on-surface-variant italic">
          No images selected yet. Upload JPEG, PNG, or WebP files or paste a hosted image URL.
        </p>
      )}
    </div>
  );
}
