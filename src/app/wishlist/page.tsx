import type { Metadata } from 'next';
import Link from 'next/link';
import { WishlistView } from '@/components/store/wishlist-view';

export const metadata: Metadata = {
  title: 'Saved Wishlist',
  description: 'Curated fine jewellery pieces saved to your Aurelia wishlist.',
};

export default function WishlistPage() {
  return (
    <>
      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-10 pb-6 sm:pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-light-outline-variant">
          <div>
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant mb-3"
            >
              <Link href="/" className="hover:text-light-primary">
                Home
              </Link>
              <span>/</span>
              <span className="text-light-on-surface">Wishlist</span>
            </nav>
            <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
              Saved Wishlist
            </h1>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md text-pretty">
            Pieces you have curated for upcoming occasions. Move any design straight into your bag
            when ready.
          </p>
        </div>
      </section>

      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pb-16 sm:pb-20">
        <WishlistView />
      </section>
    </>
  );
}
