'use client';

import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2, RotateCcw } from 'lucide-react';
import { useState, useTransition } from 'react';
import { issueRazorpayRefund } from '@/app/admin/orders/actions';
import { formatINR } from '@/lib/format';

export function RefundOrderButton({
  orderId,
  totalInPaise,
}: {
  orderId: string;
  totalInPaise: number;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  function handleRefund() {
    setResult(null);
    startTransition(async () => {
      try {
        const res = await issueRazorpayRefund(orderId);
        if (!res.ok) {
          setResult({
            ok: false,
            message: res.error || 'Could not issue Razorpay refund.',
          });
          setConfirming(false);
          return;
        }
        setResult({
          ok: true,
          message: `Refund issued via Razorpay (${res.refundId ?? 'confirmed'}).`,
        });
        setConfirming(false);
        router.refresh();
      } catch (err) {
        setResult({
          ok: false,
          message:
            err instanceof Error
              ? err.message
              : 'Unexpected error issuing refund.',
        });
        setConfirming(false);
      }
    });
  }

  return (
    <div className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-4">
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Razorpay Refund
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
          Issue a full automated refund of{' '}
          <span className="font-mono text-light-on-surface tabular-nums">
            {formatINR(totalInPaise)}
          </span>{' '}
          back to the patron&apos;s payment method.
        </p>
      </div>

      {result && (
        <div
          role={result.ok ? 'status' : 'alert'}
          className={`rounded-lg border px-4 py-3 flex items-start gap-2.5 font-body text-body-md ${
            result.ok
              ? 'border-success/30 bg-success/10 text-success'
              : 'border-light-error/30 bg-light-error/8 text-light-error'
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span>{result.message}</span>
        </div>
      )}

      {confirming ? (
        <div className="rounded-lg border border-light-error/30 bg-light-error/6 p-4 flex flex-col gap-3">
          <p className="font-body text-body-md text-light-on-surface font-medium">
            Are you sure? Refund {formatINR(totalInPaise)} via Razorpay
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={isPending}
              onClick={handleRefund}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-light-error text-light-on-error px-5 py-2 font-label text-label-md uppercase tracking-wider disabled:opacity-60"
            >
              {isPending && (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              )}
              <span>{isPending ? 'Refunding...' : 'Confirm Refund'}</span>
            </button>
            <button
              type="button"
              disabled={isPending}
              onClick={() => setConfirming(false)}
              className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-label-md text-light-on-surface hover:border-light-primary"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-light-error/45 bg-light-surface-container-lowest text-light-error px-5 py-2.5 font-label text-label-lg hover:bg-light-error hover:text-light-on-error transition-colors duration-state-change self-start"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Issue Full Refund</span>
        </button>
      )}
    </div>
  );
}
