'use client';

import { useState, type FormEvent } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function FooterNewsletterForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = email.trim();

    if (!EMAIL_REGEX.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setError(null);
    setSubscribed(true);
    setEmail('');
  }

  if (subscribed) {
    return (
      <p
        role="status"
        className="mt-1 rounded-xl border border-dark-outline-variant bg-light-primary/60 px-4 py-3 font-body text-body-md text-light-on-primary max-w-md"
      >
        Thank you — you&apos;re on the Aurelia private preview list.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2 mt-1 max-w-md">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <label className="sr-only" htmlFor="footer-newsletter-email">
          Email address
        </label>
        <input
          id="footer-newsletter-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (error) setError(null);
          }}
          placeholder="you@example.com"
          className="flex-1 min-w-0 min-h-11 rounded-full border border-dark-outline-variant bg-light-primary px-5 py-3 text-base sm:text-body-md text-light-on-primary placeholder:text-light-on-primary-container/70 focus:border-light-on-primary focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-11 rounded-full bg-light-surface-container-lowest text-light-primary px-6 py-3 font-label text-label-lg text-center transition-colors duration-state-change hover:bg-sand-surface"
        >
          Join List
        </button>
      </form>
      {error && (
        <p role="alert" className="font-body text-[12px] text-[#FFEEE1]">
          {error}
        </p>
      )}
    </div>
  );
}
