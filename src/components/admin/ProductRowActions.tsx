'use client';

import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { deleteProduct, toggleProductActive } from '@/app/admin/products/actions';

export function StatusToggleButton({
  productId,
  isActive,
}: {
  productId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticActive, setOptimisticActive] = useState(isActive);
  const [error, setError] = useState<string | null>(null);

  function handleToggle() {
    setError(null);
    const previous = optimisticActive;
    const nextActive = !previous;
    setOptimisticActive(nextActive);

    startTransition(async () => {
      try {
        const res = await toggleProductActive(productId, nextActive);
        if (!res.ok) {
          setOptimisticActive(previous);
          setError(res.error ?? 'Failed to update status');
          return;
        }
        if (typeof res.isActive === 'boolean') {
          setOptimisticActive(res.isActive);
        }
        router.refresh();
      } catch {
        setOptimisticActive(previous);
        setError('Unable to update status');
      }
    });
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        disabled={isPending}
        onClick={handleToggle}
        aria-pressed={optimisticActive}
        title={optimisticActive ? 'Click to hide piece' : 'Click to make active'}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-label text-label-sm uppercase tracking-wider transition-colors duration-state-change disabled:opacity-60 ${
          optimisticActive
            ? 'bg-success/12 text-success border border-success/25 hover:bg-success/20'
            : 'bg-sand-surface text-on-sand-surface hover:bg-sand-surface/80'
        }`}
      >
        {isPending && (
          <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
        )}
        <span>{optimisticActive ? 'Active' : 'Hidden'}</span>
      </button>
      {error && (
        <span role="alert" className="font-body text-[11px] text-light-error">
          {error}
        </span>
      )}
    </div>
  );
}

export function DeleteProductButton({
  productId,
  productTitle,
}: {
  productId: string;
  productTitle: string;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await deleteProduct(productId);
        if (!res.ok) {
          setError(res.error ?? 'Could not delete');
          setConfirming(false);
          return;
        }
        setConfirming(false);
        router.refresh();
      } catch {
        setError('Delete failed');
        setConfirming(false);
      }
    });
  }

  if (confirming) {
    return (
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={isPending}
          onClick={handleDelete}
          className="inline-flex items-center gap-1 rounded-full bg-light-error text-light-on-error px-3 py-1.5 font-label text-label-sm uppercase tracking-wider disabled:opacity-60"
        >
          {isPending && (
            <Loader2 className="w-3 h-3 animate-spin" aria-hidden="true" />
          )}
          <span>Confirm</span>
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => setConfirming(false)}
          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface hover:border-light-primary"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete ${productTitle}`}
        className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-label text-label-md text-light-error hover:border-light-error hover:bg-light-error/8 transition-colors duration-state-change"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Delete</span>
      </button>
      {error && (
        <span role="alert" className="font-body text-[11px] text-light-error">
          {error}
        </span>
      )}
    </div>
  );
}
