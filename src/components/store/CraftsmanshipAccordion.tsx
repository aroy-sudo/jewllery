'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { LUXURY_EASE } from '@/components/motion/easing';

type AccordionSection = {
  id: string;
  title: string;
  body: string;
};

const DEFAULT_CARE_RITUAL =
  'Avoid direct contact with perfumes, hairspray, and excess moisture. Wipe gently with a soft microfiber cloth after wear and store each piece individually in its Aurelia suede pouch.';

export function CraftsmanshipAccordion({
  metalType,
  careInstructions,
}: {
  metalType: string;
  careInstructions?: string | null;
}) {
  const [openId, setOpenId] = useState<string | null>('metal');

  const sections: AccordionSection[] = [
    {
      id: 'metal',
      title: 'Metal & Craftsmanship',
      body: `Hand-finished in our atelier using ${metalType}. Every Aurelia piece is crafted to be 100% nickel-free and hypoallergenic with skin-safe plating and heirloom-grade polish.`,
    },
    {
      id: 'care',
      title: 'Care Ritual',
      body: careInstructions?.trim() || DEFAULT_CARE_RITUAL,
    },
    {
      id: 'shipping',
      title: 'Insured Pan-India Shipping',
      body: 'Complimentary insured express dispatch from our Mumbai atelier within 24–48 hours. Every order arrives in tamper-evident luxury packaging requiring signature on delivery.',
    },
    {
      id: 'returns',
      title: '15-Day Returns & Exchange',
      body: 'Enjoy easy 15-day returns or complimentary size exchanges on unworn pieces returned with original tags and atelier packaging intact.',
    },
  ];

  return (
    <div className="border-y border-[#C6C8BC] divide-y divide-[#C6C8BC]">
      {sections.map((section) => {
        const isOpen = openId === section.id;

        return (
          <div key={section.id} className="py-1">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${section.id}`}
              onClick={() =>
                setOpenId((prev) => (prev === section.id ? null : section.id))
              }
              className="w-full py-3.5 flex items-center justify-between gap-4 text-left group"
            >
              <span className="font-title text-title-md text-[#1B1C1A] group-hover:text-[#566244] transition-colors">
                {section.title}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#45483F] shrink-0 transition-transform duration-300 ${
                  isOpen ? 'rotate-180 text-[#566244]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`accordion-panel-${section.id}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: LUXURY_EASE }}
                  className="overflow-hidden"
                >
                  <p className="pb-4 font-body text-body-md text-[#45483F] leading-relaxed text-pretty">
                    {section.body}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
