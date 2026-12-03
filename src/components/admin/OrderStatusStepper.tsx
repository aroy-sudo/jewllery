import { AlertTriangle, Check } from 'lucide-react';
import type { OrderStatus } from '@/lib/admin-order-styles';

const MILESTONES: Array<{
  key: 'PENDING' | 'PAID' | 'SHIPPED' | 'DELIVERED';
  label: string;
}> = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'PAID', label: 'Paid' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  if (status === 'FAILED' || status === 'REFUNDED') {
    return (
      <div
        role="status"
        className="rounded-xl border border-light-tertiary/35 bg-light-tertiary/10 p-5 flex items-start gap-3 text-light-tertiary"
      >
        <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="flex flex-col gap-1">
          <p className="font-title text-title-md text-[#1B1C1A]">
            Fulfillment Exception: {status}
          </p>
          <p className="font-body text-body-md text-[#45483F]">
            {status === 'FAILED'
              ? 'Payment verification failed or was cancelled. Update the status below if resolved manually.'
              : 'This order was refunded and sits outside standard courier dispatch.'}
          </p>
        </div>
      </div>
    );
  }

  const activeIndex = MILESTONES.findIndex((step) => step.key === status);

  return (
    <div className="rounded-xl bg-white border border-[#C6C8BC] p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-label text-label-md uppercase tracking-widest text-[#7F552D]">
          Fulfillment Pipeline
        </span>
        <span className="font-mono text-mono-sm text-[#45483F]">
          Step {activeIndex + 1} of {MILESTONES.length}
        </span>
      </div>

      <ol className="grid grid-cols-4 gap-2" aria-label="Order fulfillment progress">
        {MILESTONES.map((step, index) => {
          const isCompleted =
            index < activeIndex || (status === 'DELIVERED' && index === activeIndex);
          const isCurrent = index === activeIndex && status !== 'DELIVERED';

          return (
            <li key={step.key} className="flex flex-col items-center text-center gap-2">
              <div className="relative flex items-center justify-center w-full">
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute right-1/2 top-1/2 -translate-y-1/2 w-full h-0.5 ${
                      index <= activeIndex ? 'bg-[#566244]' : 'bg-[#C6C8BC]'
                    }`}
                  />
                )}

                <span
                  aria-current={isCurrent || (status === 'DELIVERED' && index === activeIndex) ? 'step' : undefined}
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center font-mono text-[12px] transition-colors ${
                    isCompleted
                      ? 'bg-[#566244] text-white'
                      : isCurrent
                        ? 'bg-[#566244] text-white ring-4 ring-[#566244]/20'
                        : 'bg-[#FBF9F6] border border-[#C6C8BC] text-[#76786E]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    index + 1
                  )}
                </span>
              </div>

              <span
                className={`font-label text-[11px] uppercase tracking-wider ${
                  isCompleted || isCurrent
                    ? 'text-[#1B1C1A] font-medium'
                    : 'text-[#76786E]'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
