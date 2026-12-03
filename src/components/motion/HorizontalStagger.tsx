'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export function HorizontalStagger({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.16,
            delayChildren: 0.15,
          },
        },
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.02 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
