'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { LUXURY_EASE } from './easing';

export function ImageReveal({
  children,
  delay = 0.2,
  duration = 1.05,
  immediate = false,
  className,
}: {
  children: ReactNode;
  delay?: number;
  duration?: number;
  immediate?: boolean;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 1.06, y: 20 }}
      animate={immediate ? { opacity: 1, scale: 1, y: 0 } : undefined}
      whileInView={immediate ? undefined : { opacity: 1, scale: 1, y: 0 }}
      viewport={immediate ? undefined : { once: true, amount: 0.15 }}
      transition={{ duration, delay, ease: LUXURY_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
