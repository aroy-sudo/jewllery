'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Loader2,
  Lock,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { JewelryImage } from '@/components/cloudinary/JewelryImage';
import { LUXURY_EASE } from '@/components/motion/easing';
import { formatINR } from '@/lib/format';
import { selectCartTotals, useCartStore } from '@/store/useCartStore';

type RazorpaySuccessResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayFailedResponse = {
  error?: {
    description?: string;
    reason?: string;
  };
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
};

type RazorpayInstance = {
  open: () => void;
  on: (
    event: 'payment.failed',
    callback: (response: RazorpayFailedResponse) => void
  ) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => RazorpayInstance;
  }
}

let razorpayScriptPromise: Promise<boolean> | null = null;

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') {
    return Promise.resolve(false);
  }

  if (typeof window.Razorpay === 'function') {
    return Promise.resolve(true);
  }

  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise<boolean>((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (existing) {
      existing.addEventListener('load', () => resolve(typeof window.Razorpay === 'function'), {
        once: true,
      });
      existing.addEventListener('error', () => {
        razorpayScriptPromise = null;
        resolve(false);
      }, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(typeof window.Razorpay === 'function');
    script.onerror = () => {
      razorpayScriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return razorpayScriptPromise;
}

type ShippingFormState = {
  fullName: string;
  email: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};

const INITIAL_FORM: ShippingFormState = {
  fullName: '',
  email: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
  country: 'India',
};

export function CheckoutView() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<ShippingFormState>(INITIAL_FORM);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'creating' | 'verifying' | 'redirecting'>('idle');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const items = useCartStore((s) => s.items);
  const isBusy = phase !== 'idle';

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-7 h-[480px] rounded-md bg-light-surface-container-low border border-light-outline-variant animate-pulse" />
        <div className="lg:col-span-5 h-[400px] rounded-md bg-light-surface-container-low border border-light-outline-variant animate-pulse" />
      </div>
    );
  }

  if (phase === 'verifying' || phase === 'redirecting') {
    return (
      <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-12 text-center flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 text-light-primary animate-spin" aria-hidden="true" />
        <h2 className="font-headline text-headline-md text-light-on-surface">
          {phase === 'verifying'
            ? 'Verifying your payment...'
            : 'Confirming your order...'}
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {phase === 'verifying'
            ? 'Securing your pieces and generating your confirmation.'
            : 'Taking you to your order confirmation.'}
        </p>
      </div>
    );
  }

  const { totalCount, subtotalInPaise } = selectCartTotals(items);

  if (items.length === 0) {
    return (
      <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-12 text-center flex flex-col items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-primary">
          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
        </div>
        <h2 className="font-headline text-headline-md text-light-on-surface">
          Your bag is empty
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
          Add a piece to your bag before proceeding to shipping and checkout.
        </p>
        <Link
          href="/shop"
          className="mt-2 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-2.5 font-label text-label-lg transition-all duration-state-change hover:bg-light-primary-container active:scale-[0.97]"
        >
          Explore Collection
        </Link>
      </div>
    );
  }

  function updateField(field: keyof ShippingFormState, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError(null);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isBusy) return;

    const requiredFields: Array<[keyof ShippingFormState, string]> = [
      ['fullName', 'Full Name'],
      ['email', 'Email'],
      ['phone', 'Phone'],
      ['line1', 'Address Line 1'],
      ['city', 'City'],
      ['state', 'State'],
      ['pincode', 'Pincode'],
      ['country', 'Country'],
    ];

    for (const [key, label] of requiredFields) {
      if (!form[key].trim()) {
        setError(`Please enter your ${label}.`);
        return;
      }
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setPhase('creating');

    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        setError('Unable to load Razorpay checkout. Please check your connection and try again.');
        setPhase('idle');
        return;
      }

      const createResponse = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          customerEmail: form.email.trim(),
          customerPhone: form.phone.trim(),
          shippingAddress: {
            fullName: form.fullName.trim(),
            line1: form.line1.trim(),
            ...(form.line2.trim() ? { line2: form.line2.trim() } : {}),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode.trim(),
            country: form.country.trim(),
          },
        }),
      });

      const createData = (await createResponse.json().catch(() => null)) as {
        orderId?: string;
        razorpayOrderId?: string;
        amountInPaise?: number;
        currency?: string;
        keyId?: string;
        error?: string;
      } | null;

      if (
        !createResponse.ok ||
        !createData?.orderId ||
        !createData.razorpayOrderId ||
        !createData.keyId ||
        !createData.amountInPaise
      ) {
        setError(
          createData?.error || 'Could not initialize your order. Please try again.'
        );
        setPhase('idle');
        return;
      }

      const localOrderId = createData.orderId;
      let paymentHandled = false;

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountInPaise,
        currency: createData.currency || 'INR',
        name: 'Aurelia',
        description: 'Fine Jewellery Order',
        order_id: createData.razorpayOrderId,
        prefill: {
          name: form.fullName.trim(),
          email: form.email.trim(),
          contact: form.phone.trim(),
        },
        theme: {
          color: '#566244',
        },
        modal: {
          ondismiss: () => {
            if (!paymentHandled) {
              setPhase('idle');
              setError(
                'Payment window was closed before completing payment. Your bag is saved so you can try again.'
              );
            }
          },
        },
        handler: async (rzpResponse) => {
          paymentHandled = true;
          setPhase('verifying');
          setError(null);

          try {
            const verifyRes = await fetch('/api/checkout/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                orderId: localOrderId,
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              }),
            });

            const verifyData = (await verifyRes.json().catch(() => null)) as {
              ok?: boolean;
              orderId?: string;
              error?: string;
            } | null;

            if (!verifyRes.ok || !verifyData?.ok || !verifyData.orderId) {
              setError(
                verifyData?.error ||
                  'Payment verification failed. Your card was not confirmed—please contact concierge or try again.'
              );
              setPhase('idle');
              return;
            }

            setPhase('redirecting');
            useCartStore.getState().clearCart();
            router.push(`/orders/${verifyData.orderId}`);
          } catch {
            setError(
              'Network error while verifying payment. Please do not reorder before checking My Orders.'
            );
            setPhase('idle');
          }
        },
      });

      rzp.on('payment.failed', (failure) => {
        if (!paymentHandled) {
          setPhase('idle');
          setError(
            failure?.error?.description ||
              'Payment could not be completed. Please try another method or retry.'
          );
        }
      });

      rzp.open();
    } catch {
      setError('Network error while connecting to payment gateway. Please try again.');
      setPhase('idle');
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-start pb-safe lg:pb-0">
      {/* Mobile Collapsible Order Summary Accordion (< lg) */}
      <div className="lg:hidden rounded-md bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden">
        <button
          type="button"
          aria-expanded={mobileSummaryOpen}
          aria-controls="mobile-checkout-summary"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          className="w-full min-h-12 px-4 py-3.5 flex items-center justify-between gap-3 text-left bg-light-surface-container-low/60"
        >
          <span className="flex items-center gap-2 min-w-0">
            <ShoppingBag className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
            <span className="font-label text-label-lg text-light-on-surface truncate">
              {mobileSummaryOpen ? 'Hide Order Summary' : 'Show Order Summary'} · {totalCount}{' '}
              {totalCount === 1 ? 'piece' : 'pieces'}
            </span>
            <ChevronDown
              className={`w-4 h-4 text-light-on-surface-variant shrink-0 transition-transform duration-200 ${
                mobileSummaryOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </span>
          <span className="font-headline text-title-lg text-light-on-surface tabular-nums shrink-0">
            {formatINR(subtotalInPaise)}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {mobileSummaryOpen && (
            <motion.div
              id="mobile-checkout-summary"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: LUXURY_EASE }}
              className="overflow-hidden border-t border-light-outline-variant"
            >
              <div className="px-4 py-3 flex flex-col divide-y divide-light-outline-variant">
                {items.map((item) => (
                  <div key={`mobile-${item.variantId}`} className="py-3 flex items-center gap-3">
                    <div className="w-12 h-12 shrink-0 rounded bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex items-center justify-center">
                      <JewelryImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-contain p-1"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-title text-sm font-medium text-light-on-surface truncate">
                        {item.title}
                      </p>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums shrink-0">
                      {formatINR(item.priceInPaise * item.quantity)}
                    </span>
                  </div>
                ))}
                <div className="pt-3 pb-1 flex items-center justify-between font-body text-body-md">
                  <span className="text-light-on-surface-variant">Insured express delivery</span>
                  <span className="font-label text-label-md text-light-primary">Complimentary</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Left Column: Shipping Details Form */}
      <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Delivery Address
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Insured courier requires a signature upon delivery.
            </p>
          </div>
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline shrink-0"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Cart</span>
          </Link>
        </div>

        <form id="checkout-shipping-form" onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Full Name *</span>
              <input
                type="text"
                required
                autoComplete="name"
                disabled={isBusy}
                placeholder="Aarav Sharma"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Email *</span>
              <input
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                disabled={isBusy}
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Phone *</span>
              <input
                type="tel"
                required
                autoComplete="tel"
                disabled={isBusy}
                inputMode="tel"
                placeholder="+91 98765 43210"
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-base sm:text-mono-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Address Line 1 *
              </span>
              <input
                type="text"
                required
                autoComplete="street-address"
                disabled={isBusy}
                placeholder="Flat / House No., Building, Street"
                value={form.line1}
                onChange={(e) => updateField('line1', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="sm:col-span-2 flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">
                Address Line 2 (Optional)
              </span>
              <input
                type="text"
                autoComplete="address-line2"
                disabled={isBusy}
                placeholder="Landmark, Locality"
                value={form.line2}
                onChange={(e) => updateField('line2', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">City *</span>
              <input
                type="text"
                required
                autoComplete="address-level2"
                disabled={isBusy}
                placeholder="Mumbai"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">State *</span>
              <input
                type="text"
                required
                autoComplete="address-level1"
                disabled={isBusy}
                placeholder="Maharashtra"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Pincode *</span>
              <input
                type="text"
                required
                autoComplete="postal-code"
                disabled={isBusy}
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="400001"
                value={form.pincode}
                onChange={(e) => updateField('pincode', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 font-mono text-base sm:text-mono-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Country *</span>
              <input
                type="text"
                required
                autoComplete="country-name"
                disabled={isBusy}
                value={form.country}
                onChange={(e) => updateField('country', e.target.value)}
                className="w-full min-h-11 rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
              />
            </label>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-light-error/40 bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-error"
            >
              {error}
            </p>
          )}
        </form>
      </div>

      {/* Right Column: Live Order Summary Panel */}
      <aside className="lg:col-span-5 flex flex-col gap-5 lg:sticky lg:top-28">
        <div className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-5 sm:p-8 flex flex-col gap-5">
          <h2 className="hidden lg:block font-headline text-headline-md text-light-on-surface">
            Order Summary
          </h2>

          <div className="hidden lg:flex flex-col divide-y divide-light-outline-variant border-b border-light-outline-variant">
            {items.map((item) => (
              <div key={item.variantId} className="py-3.5 flex items-center gap-3.5">
                <div className="w-14 h-14 shrink-0 rounded bg-light-surface-container-low border border-light-outline-variant overflow-hidden flex items-center justify-center">
                  <JewelryImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-contain p-1"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-title text-title-md text-light-on-surface truncate">
                    {item.title}
                  </p>
                  <p className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                  {formatINR(item.priceInPaise * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 pb-4 border-b border-light-outline-variant font-body text-body-md">
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">
                Subtotal · {totalCount} {totalCount === 1 ? 'piece' : 'pieces'}
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {formatINR(subtotalInPaise)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-light-on-surface-variant">Insured express delivery</span>
              <span className="font-label text-label-md text-light-primary">Complimentary</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="font-title text-title-lg text-light-on-surface">Grand Total</span>
            <span className="font-headline text-headline-lg text-light-on-surface tabular-nums">
              {formatINR(subtotalInPaise)}
            </span>
          </div>

          <motion.button
            type="submit"
            form="checkout-shipping-form"
            disabled={isBusy}
            whileTap={{ scale: 0.97 }}
            className="w-full min-h-12 inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary py-3.5 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container tabular-nums disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {phase === 'creating' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Opening Razorpay...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>Proceed to Payment · {formatINR(subtotalInPaise)}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </>
            )}
          </motion.button>

          <p className="inline-flex items-center justify-center gap-1.5 text-center font-label text-label-sm text-light-on-surface-variant">
            <ShieldCheck className="w-3.5 h-3.5 text-light-primary shrink-0" aria-hidden="true" />
            <span>Secured by Razorpay — UPI, Cards &amp; Netbanking</span>
          </p>

          <Link
            href="/cart"
            className="w-full min-h-11 inline-flex items-center justify-center text-center rounded-full border border-light-outline-variant py-3 font-label text-label-md text-light-on-surface hover:border-light-primary transition-colors duration-state-change"
          >
            Back to Cart
          </Link>
        </div>

        <div className="rounded-md bg-sand-surface text-on-sand-surface p-5 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-label text-label-md">Insured to your door</p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Every parcel is fully insured until signed for in person.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RefreshCw className="w-5 h-5 text-light-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-label text-label-md">Complimentary resizing &amp; 30-day returns</p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Enjoy complimentary atelier care and easy returns.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
