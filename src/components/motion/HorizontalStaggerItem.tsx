'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { LUXURY_EASE } from './easing';

export function HorizontalStaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: 70 },
        visible: {
          opacity: 1,
          x: 0,
          transition: {
            duration: 0.95,
            ease: LUXURY_EASE,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
