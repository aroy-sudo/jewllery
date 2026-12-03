'use client';

import Link from 'next/link';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { useEffect } from 'react';

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Route error boundary caught:', error);
  }, [error]);

  return (
    <section className="bg-light-surface min-h-[70dvh] flex items-center justify-center px-4 sm:px-5 lg:px-page-margin py-16">
      <div className="max-w-lg w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-5">
        <div className="w-14 h-14 rounded-full bg-light-error/10 border border-light-error/25 text-light-error flex items-center justify-center">
          <AlertCircle className="w-6 h-6" aria-hidden="true" />
        </div>

        <h1 className="font-headline text-display-md-mobile lg:text-headline-lg text-light-on-surface text-balance">
          Something Went Awry
        </h1>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          We encountered a temporary issue loading this view. Your bag and saved wishlist remain safe.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface px-6 py-3 font-label text-label-lg text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
