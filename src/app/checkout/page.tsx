import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckoutView } from '@/components/store/checkout-view';

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Enter your delivery address and review your Aurelia fine jewellery order.',
};

export default function CheckoutPage() {
  return (
    <>
      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pt-6 sm:pt-10 pb-5 sm:pb-6">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 font-label text-label-md text-light-on-surface-variant mb-3"
        >
          <Link href="/" className="hover:text-light-primary">
            Home
          </Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-light-primary">
            Bag
          </Link>
          <span>/</span>
          <span className="text-light-on-surface">Checkout</span>
        </nav>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-6 border-b border-light-outline-variant">
          <h1 className="font-headline text-display-md-mobile lg:text-display-md text-light-on-surface">
            Checkout
          </h1>
          <span className="font-body text-body-md text-light-on-surface-variant">
            Complimentary insured delivery on all orders
          </span>
        </div>
      </section>

      <section className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin pb-16 sm:pb-20">
        <CheckoutView />
      </section>
    </>
  );
}
