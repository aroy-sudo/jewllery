'use client';

import { CheckCircle2, MapPin, Truck } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';

const PINCODE_STORAGE_KEY = 'aurelia-pincode';
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const METRO_PREFIXES = new Set(['11', '56', '50', '60', '70', '38']);

type DeliveryEstimate = {
  pincode: string;
  formattedDate: string;
  windowLabel: string;
};

function addBusinessDaysSkippingSundays(startDate: Date, businessDays: number): Date {
  const date = new Date(startDate.getTime());
  let remaining = businessDays;

  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0) {
      remaining -= 1;
    }
  }
  return date;
}

function computeDeliveryEstimate(pincode: string): DeliveryEstimate {
  const prefix3 = Number(pincode.slice(0, 3));
  const prefix2 = pincode.slice(0, 2);

  let maxDays = 6;
  let windowLabel = '4–6 business days';

  if (prefix3 >= 400 && prefix3 <= 421) {
    maxDays = 3;
    windowLabel = '2–3 business days';
  } else if (METRO_PREFIXES.has(prefix2)) {
    maxDays = 4;
    windowLabel = '3–4 business days';
  }

  const eta = addBusinessDaysSkippingSundays(new Date(), maxDays);
  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(eta);

  return {
    pincode,
    formattedDate,
    windowLabel,
  };
}

export function PincodeEstimator() {
  const [pincodeInput, setPincodeInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<DeliveryEstimate | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PINCODE_STORAGE_KEY)?.trim() ?? '';
      if (PINCODE_REGEX.test(saved)) {
        setPincodeInput(saved);
        setEstimate(computeDeliveryEstimate(saved));
      }
    } catch {
      // Ignore localStorage access restrictions
    }
  }, []);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const cleaned = pincodeInput.trim();

    if (!PINCODE_REGEX.test(cleaned)) {
      setError('Please enter a valid 6-digit Indian pincode.');
      setEstimate(null);
      return;
    }

    setError(null);
    const nextEstimate = computeDeliveryEstimate(cleaned);
    setEstimate(nextEstimate);

    try {
      window.localStorage.setItem(PINCODE_STORAGE_KEY, cleaned);
    } catch {
      // Ignore localStorage restrictions
    }
  }

  return (
    <div className="rounded-lg border border-[#C6C8BC] bg-[#FBF9F6] p-4 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Truck className="w-4 h-4 text-[#566244] shrink-0" aria-hidden="true" />
        <span className="font-label text-label-md uppercase tracking-wider text-[#1B1C1A]">
          Check Delivery &amp; Insured Dispatch
        </span>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex items-center gap-2">
        <div className="relative flex-1">
          <MapPin
            className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#76786E] pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="postal-code"
            maxLength={6}
            value={pincodeInput}
            onChange={(e) => {
              const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
              setPincodeInput(digitsOnly);
              if (error) setError(null);
            }}
            placeholder="Enter 6-digit pincode"
            aria-label="Enter 6-digit pincode"
            className="w-full min-h-11 rounded-full border border-[#C6C8BC] bg-white pl-9 pr-4 py-2 font-mono text-base sm:text-mono-sm text-[#1B1C1A] placeholder:text-[#76786E] focus:border-[#566244] focus:ring-1 focus:ring-[#566244] outline-none"
          />
        </div>
        <button
          type="submit"
          className="min-h-11 rounded-full border border-[#566244] bg-white text-[#566244] px-5 py-2 font-label text-label-md hover:bg-[#566244] hover:text-white transition-colors duration-state-change shrink-0"
        >
          Check
        </button>
      </form>

      {error && (
        <p role="alert" className="font-body text-[12px] text-light-error">
          {error}
        </p>
      )}

      {estimate && (
        <div className="rounded-md bg-white border border-[#C6C8BC]/80 px-3.5 py-2.5 flex items-start gap-2.5">
          <CheckCircle2
            className="w-4 h-4 text-success shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="flex flex-col gap-0.5">
            <p className="font-body text-[13px] font-medium text-[#1B1C1A]">
              Estimated delivery to{' '}
              <span className="font-mono">{estimate.pincode}</span> by{' '}
              <span className="text-[#566244]">{estimate.formattedDate}</span> — Free Insured Shipping
            </p>
            <p className="font-body text-[12px] text-[#45483F]">
              Dispatched within 24–48 hrs from our Mumbai atelier ({estimate.windowLabel}) · Tamper-evident packaging
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
