'use client';

import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

export function SpinningScrollBadge({
  href = '#collections',
  label = 'Explore collections',
}: {
  href?: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      className="group relative hidden sm:inline-flex items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary"
    >
      <motion.svg
        viewBox="0 0 100 100"
        className="w-full h-full text-light-on-surface"
        animate={{ rotate: 360 }}
        transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
        aria-hidden="true"
      >
        <defs>
          <path
            id="aurelia-badge-circle"
            d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
          />
        </defs>
        <text className="fill-current font-label text-[9.2px] uppercase tracking-[0.22em]">
          <textPath href="#aurelia-badge-circle" startOffset="0%">
            EXPLORE ALL • EXPLORE ALL •
          </textPath>
        </text>
      </motion.svg>

      <span className="absolute inset-0 m-auto w-11 h-11 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-105 group-hover:bg-light-primary-container">
        <ArrowDown className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden="true" />
      </span>
    </a>
  );
}
