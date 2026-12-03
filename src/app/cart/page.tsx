import type { Metadata } from 'next';
import Link from 'next/link';
import { CartPageView } from '@/components/store/cart-page-view';

export const metadata: Metadata = {
  title: 'Your Bag',
  description: 'Review your selected Aurelia fine jewellery pieces before checkout.',
};

export default function CartPage() {
  return (
    <>
      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-10 pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant mb-3"
        >
          <Link href="/" className="hover:text-light-primary">
            Home
          </Link>
          <span>/</span>
          <span className="text-light-on-surface">Your Bag</span>
        </nav>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-6 border-b border-light-outline-variant">
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
            Your Bag
          </h1>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Every piece ships insured with complimentary atelier packaging
          </span>
        </div>
      </section>

      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pb-16 sm:pb-20">
        <CartPageView />
      </section>
    </>
  );
}
