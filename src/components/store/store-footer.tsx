import Link from 'next/link';
import { ArrowUp } from 'lucide-react';
import { FooterNewsletterForm } from '@/components/store/footer-newsletter-form';

export function StoreFooter() {
  return (
    <footer
      id="footer"
      className="bg-light-primary-container text-light-on-primary-container pt-12 sm:pt-16 pb-10 pb-safe"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-5 lg:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 sm:gap-10 pb-10 sm:pb-14 border-b border-dark-outline-variant">
          <div className="lg:col-span-4 flex flex-col gap-4">
            <h3 className="font-headline text-headline-md text-light-on-primary">
              New pieces, first.
            </h3>
            <p className="font-body text-body-md text-light-on-primary-container max-w-sm">
              One thoughtful note when new atelier editions arrive. New subscribers receive 10% off
              their first piece.
            </p>
            <FooterNewsletterForm />
          </div>

          <div className="lg:col-span-2 flex flex-col gap-3">
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-primary-container">
              Shop
            </span>
            <ul className="flex flex-col gap-2.5 font-body text-body-md text-light-on-primary-container">
              <li>
                <Link href="/shop" className="hover:text-light-on-primary transition-colors">
                  All Jewellery
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=rings"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Rings
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=necklaces"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Necklaces
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=earrings"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Earrings
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=bracelets"
                  className="hover:text-light-on-primary transition-colors"
                >
                  Bracelets
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-3">
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-primary-container">
              Client Care
            </span>
            <ul className="flex flex-col gap-2.5 font-body text-body-md text-light-on-primary-container">
              <li>
                <Link href="/cart" className="hover:text-light-on-primary transition-colors">
                  Your Bag
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-light-on-primary transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/checkout" className="hover:text-light-on-primary transition-colors">
                  Checkout
                </Link>
              </li>
              <li>
                <Link href="/#atelier" className="hover:text-light-on-primary transition-colors">
                  Our Atelier &amp; Care
                </Link>
              </li>
              <li>
                <Link href="/#contact" className="hover:text-light-on-primary transition-colors">
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-3">
            <span className="font-label text-label-md uppercase tracking-widest text-light-on-primary-container">
              Concierge
            </span>
            <p className="font-mono text-mono-sm text-light-on-primary-container">
              +91 (22) 5550 0148
            </p>
            <p className="font-body text-body-md text-light-on-primary-container">
              concierge@aurelia.co
            </p>
          </div>
        </div>

        <div className="py-8 sm:py-10 border-b border-dark-outline-variant flex items-center justify-center">
          <span className="font-headline text-display-md-mobile sm:text-display-lg tracking-widest uppercase text-light-on-primary-container opacity-90">
            AURELIA
          </span>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-body text-body-md text-light-on-primary-container text-center sm:text-left">
          <span>© 2026 Aurelia Fine Jewellery. All rights reserved.</span>
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-6">
            <Link href="/shop" className="hover:text-light-on-primary">
              Catalogue
            </Link>
            <Link href="/cart" className="hover:text-light-on-primary">
              Bag
            </Link>
            <Link href="/wishlist" className="hover:text-light-on-primary">
              Wishlist
            </Link>
            <a href="#top" className="hover:text-light-on-primary inline-flex items-center gap-1">
              <span>Back to top</span>
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
