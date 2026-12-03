'use client';

import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mail,
} from 'lucide-react';
import { useState, useTransition, type FormEvent } from 'react';
import { updateOrderStatus } from '@/app/admin/orders/actions';
import {
  ORDER_STATUS_LIST,
  type OrderStatus,
} from '@/lib/admin-order-styles';

type OrderStatusFormProps = {
  orderId: string;
  currentStatus: OrderStatus;
  customerEmail: string;
};

type FeedbackState =
  | { kind: 'error'; message: string }
  | { kind: 'warning'; message: string }
  | { kind: 'success'; message: string }
  | null;

export function OrderStatusForm({
  orderId,
  currentStatus,
  customerEmail,
}: OrderStatusFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [trackingNote, setTrackingNote] = useState('');
  const [notifyCustomer, setNotifyCustomer] = useState(
    currentStatus === 'SHIPPED' || currentStatus === 'DELIVERED'
  );
  const [feedback, setFeedback] = useState<FeedbackState>(null);

  function handleStatusChange(next: OrderStatus) {
    setStatus(next);
    setFeedback(null);
    if (next === 'SHIPPED' || next === 'DELIVERED') {
      setNotifyCustomer(true);
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      try {
        const res = await updateOrderStatus({
          orderId,
          status,
          notifyCustomer,
          trackingNote: trackingNote.trim() || undefined,
        });

        if (!res.ok) {
          setFeedback({
            kind: 'error',
            message: res.error || 'Could not update order status.',
          });
          return;
        }

        const updatedStatus = res.status ?? status;
        if (notifyCustomer) {
          if (res.emailSent) {
            setFeedback({
              kind: 'success',
              message: `Order marked ${updatedStatus} and email sent to ${customerEmail}.`,
            });
          } else {
            setFeedback({
              kind: 'warning',
              message: `Order marked ${updatedStatus}, but Resend email failed: ${
                res.emailError || 'Delivery error'
              }`,
            });
          }
        } else {
          setFeedback({
            kind: 'success',
            message: `Order marked ${updatedStatus}.`,
          });
        }

        router.refresh();
      } catch (err) {
        setFeedback({
          kind: 'error',
          message:
            err instanceof Error
              ? err.message
              : 'Unexpected error updating status.',
        });
      }
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 flex flex-col gap-5"
    >
      <div>
        <h2 className="font-headline text-headline-sm text-light-on-surface">
          Fulfillment Status
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant mt-0.5">
          Update the order lifecycle stage and optionally dispatch an email to the patron.
        </p>
      </div>

      {feedback && (
        <div
          role={feedback.kind === 'error' ? 'alert' : 'status'}
          className={`rounded-lg border px-4 py-3 flex items-start gap-2.5 font-body text-body-md ${
            feedback.kind === 'error'
              ? 'border-light-error/30 bg-light-error/8 text-light-error'
              : feedback.kind === 'warning'
                ? 'border-warning/35 bg-warning/10 text-warning'
                : 'border-success/30 bg-success/10 text-success'
          }`}
        >
          {feedback.kind === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          ) : feedback.kind === 'warning' ? (
            <AlertTriangle
              className="w-4 h-4 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          ) : (
            <CheckCircle2
              className="w-4 h-4 shrink-0 mt-0.5"
              aria-hidden="true"
            />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label
          htmlFor="order-status-select"
          className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
        >
          Order Status
        </label>
        <select
          id="order-status-select"
          value={status}
          disabled={isPending}
          onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
          className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-label text-base sm:text-label-lg text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
        >
          {ORDER_STATUS_LIST.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label
          htmlFor="tracking-note"
          className="font-label text-label-md uppercase tracking-wider text-light-on-surface"
        >
          Courier / Tracking Note
        </label>
        <input
          id="tracking-note"
          type="text"
          maxLength={300}
          disabled={isPending}
          value={trackingNote}
          onChange={(e) => setTrackingNote(e.target.value)}
          placeholder="e.g., BlueDart AWB #94827104 — Insured Express"
          className="min-h-11 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-base sm:text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-1 focus:ring-light-primary outline-none disabled:opacity-60"
        />
        <p className="font-body text-[12px] text-light-on-surface-variant">
          Included in the notification email when enabled below (ideal for{' '}
          <span className="font-medium text-light-on-surface">SHIPPED</span>).
        </p>
      </div>

      <label className="flex items-start gap-3 rounded-lg border border-light-outline-variant bg-light-surface px-4 py-3 cursor-pointer">
        <input
          type="checkbox"
          disabled={isPending}
          checked={notifyCustomer}
          onChange={(e) => setNotifyCustomer(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-light-outline accent-light-primary"
        />
        <span className="flex flex-col gap-0.5">
          <span className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-on-surface">
            <Mail className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
            <span>Email status update to customer</span>
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant break-all">
            {customerEmail}
          </span>
        </span>
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container disabled:opacity-60"
      >
        {isPending && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        <span>{isPending ? 'Updating Status...' : 'Update Status'}</span>
      </button>
    </form>
  );
}
