import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Gem } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Piece Not Found',
  description: 'The requested page or jewellery piece could not be found.',
};

export default function NotFoundPage() {
  return (
    <section className="bg-light-surface min-h-[70dvh] flex items-center justify-center px-4 sm:px-5 lg:px-page-margin py-16">
      <div className="max-w-lg w-full rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-8 sm:p-12 text-center flex flex-col items-center gap-5">
        <div className="w-14 h-14 rounded-full bg-sand-surface/45 border border-light-outline-variant text-light-primary flex items-center justify-center">
          <Gem className="w-6 h-6" aria-hidden="true" />
        </div>

        <span className="font-mono text-mono-sm uppercase tracking-widest text-light-secondary">
          404 · Not Found
        </span>

        <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface text-balance">
          Piece Not Found
        </h1>

        <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
          This piece or page may have been retired from the atelier archive or moved to a new location.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <span>Browse Collection</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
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
