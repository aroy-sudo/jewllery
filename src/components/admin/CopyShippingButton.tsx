'use client';

import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ShippingAddress } from '@/db/schema';

type CopyShippingButtonProps = {
  shippingAddress: ShippingAddress;
  customerEmail: string;
  customerPhone: string;
  compact?: boolean;
};

export function CopyShippingButton({
  shippingAddress,
  customerEmail,
  customerPhone,
  compact = false,
}: CopyShippingButtonProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const lines = [
      shippingAddress.fullName,
      shippingAddress.line1,
      shippingAddress.line2?.trim() || null,
      `${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.pincode}`,
      shippingAddress.country,
      `Phone: ${customerPhone}`,
      `Email: ${customerEmail}`,
    ].filter((line): line is string => Boolean(line));

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => {
        void handleCopy();
      }}
      aria-label={`Copy shipping details for ${shippingAddress.fullName}`}
      title="Copy shipping details"
      className={`inline-flex items-center justify-center gap-1.5 rounded-full border transition-colors duration-state-change ${
        copied
          ? 'border-success/40 bg-success/12 text-success'
          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
      } ${compact ? 'px-3 py-1.5 font-label text-label-sm uppercase tracking-wider' : 'px-4 py-2 font-label text-label-md'}`}
    >
      {copied ? (
        <>
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{compact ? 'Copy' : 'Copy Shipping Details'}</span>
        </>
      )}
    </button>
  );
}
