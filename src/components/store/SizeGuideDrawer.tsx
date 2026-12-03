'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Ruler, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LUXURY_EASE } from '@/components/motion/easing';

type RingSizeRow = {
  indianSize: number;
  diameterMm: number;
  circumferenceMm: number;
  usSize: string;
};

const INDIAN_RING_SIZES: RingSizeRow[] = [
  { indianSize: 8, diameterMm: 15.3, circumferenceMm: 48.0, usSize: '4.5' },
  { indianSize: 10, diameterMm: 15.9, circumferenceMm: 50.0, usSize: '5.5' },
  { indianSize: 12, diameterMm: 16.5, circumferenceMm: 51.9, usSize: '6' },
  { indianSize: 14, diameterMm: 17.2, circumferenceMm: 54.0, usSize: '7' },
  { indianSize: 16, diameterMm: 17.8, circumferenceMm: 55.9, usSize: '7.5' },
  { indianSize: 18, diameterMm: 18.5, circumferenceMm: 58.1, usSize: '8.5' },
  { indianSize: 20, diameterMm: 19.1, circumferenceMm: 60.0, usSize: '9.5' },
  { indianSize: 22, diameterMm: 19.8, circumferenceMm: 62.2, usSize: '10' },
];

type NecklaceLengthOption = {
  inches: number;
  name: string;
  note: string;
  arcPath: string;
  labelY: number;
};

const NECKLACE_LENGTHS: NecklaceLengthOption[] = [
  {
    inches: 14,
    name: 'Choker',
    note: 'Sits closely at the base of the neck—ideal for open collars and off-shoulder silhouettes.',
    arcPath: 'M 105 92 Q 140 120 175 92',
    labelY: 112,
  },
  {
    inches: 16,
    name: 'Collar',
    note: 'Rests gracefully right along the collarbone for effortless everyday wear.',
    arcPath: 'M 98 96 Q 140 142 182 96',
    labelY: 132,
  },
  {
    inches: 18,
    name: 'Princess',
    note: 'Our most versatile length—falls just below the collarbone to frame pendants cleanly.',
    arcPath: 'M 92 100 Q 140 168 188 100',
    labelY: 154,
  },
  {
    inches: 20,
    name: 'Matinee',
    note: 'Creates a soft, elongated drape that layers naturally beneath 16" and 18" chains.',
    arcPath: 'M 88 104 Q 140 198 192 104',
    labelY: 179,
  },
  {
    inches: 24,
    name: 'Opera',
    note: 'Dramatic statement drop reaching mid-sternum—striking over knitwear or eveningwear.',
    arcPath: 'M 85 108 Q 140 236 195 108',
    labelY: 208,
  },
];

function findClosestRingSize(diameterMm: number): RingSizeRow {
  let closest = INDIAN_RING_SIZES[0];
  let smallestDiff = Math.abs(diameterMm - closest.diameterMm);

  for (const row of INDIAN_RING_SIZES) {
    const diff = Math.abs(diameterMm - row.diameterMm);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      closest = row;
    }
  }
  return closest;
}

export function SizeGuideDrawer({
  defaultTab = 'rings',
}: {
  defaultTab?: 'rings' | 'necklaces';
}) {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'rings' | 'necklaces'>(defaultTab);
  const [diameterMm, setDiameterMm] = useState(16.5);
  const [selectedLength, setSelectedLength] = useState<number>(18);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const matchedRing = findClosestRingSize(diameterMm);
  const activeNecklace =
    NECKLACE_LENGTHS.find((item) => item.inches === selectedLength) ??
    NECKLACE_LENGTHS[2];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="min-h-10 inline-flex items-center gap-1.5 font-label text-label-md text-[#7F552D] hover:text-[#566244] underline-offset-4 hover:underline transition-colors"
      >
        <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Size &amp; Fit Guide</span>
      </button>

      <AnimatePresence>
        {open && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Aurelia Size and Fit Guide"
            className="fixed inset-0 z-50 flex justify-end"
          >
            <motion.button
              type="button"
              aria-label="Close size guide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-[#1B1C1A]/40 backdrop-blur-[1px]"
            />

            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="relative z-10 w-full sm:max-w-lg h-[100dvh] bg-[#FBF9F6] border-l border-[#C6C8BC] flex flex-col overflow-hidden overscroll-contain pt-safe pb-safe sm:pt-0 sm:pb-0"
            >
              {/* Drawer Header */}
              <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-[#C6C8BC] flex items-center justify-between gap-4 shrink-0">
                <div>
                  <span className="font-label text-label-sm uppercase tracking-widest text-[#7F552D] block">
                    Atelier Fit Reference
                  </span>
                  <h2 className="font-headline text-headline-sm text-[#1B1C1A]">
                    Size &amp; Fit Guide
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close size guide"
                  className="inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#C6C8BC] bg-white text-[#1B1C1A] hover:border-[#566244] transition-colors shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              {/* Tabs */}
              <div className="px-4 sm:px-6 pt-3.5 sm:pt-4 pb-3 border-b border-[#C6C8BC] bg-[#F5F3F0]/60 shrink-0">
                <div
                  role="tablist"
                  aria-label="Size guide sections"
                  className="grid grid-cols-2 gap-1.5 rounded-full bg-[#EFEEEB] border border-[#C6C8BC] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'rings'}
                    onClick={() => setActiveTab('rings')}
                    className={`min-h-10 rounded-full py-2 font-label text-label-md transition-colors duration-state-change ${
                      activeTab === 'rings'
                        ? 'bg-[#566244] text-white'
                        : 'text-[#45483F] hover:text-[#1B1C1A]'
                    }`}
                  >
                    Ring Size (India)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'necklaces'}
                    onClick={() => setActiveTab('necklaces')}
                    className={`min-h-10 rounded-full py-2 font-label text-label-md transition-colors duration-state-change ${
                      activeTab === 'necklaces'
                        ? 'bg-[#566244] text-white'
                        : 'text-[#45483F] hover:text-[#1B1C1A]'
                    }`}
                  >
                    Necklace Length
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 py-5 sm:py-6 flex flex-col gap-5 sm:gap-6">
                {activeTab === 'rings' ? (
                  <>
                    {/* Interactive Diameter Finder */}
                    <div className="rounded-xl bg-white border border-[#C6C8BC] p-5 flex flex-col gap-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <label
                          htmlFor="ring-diameter-slider"
                          className="font-label text-label-md uppercase tracking-wider text-[#1B1C1A]"
                        >
                          Inner Diameter Finder
                        </label>
                        <span className="font-mono text-mono-md text-[#566244] tabular-nums">
                          {diameterMm.toFixed(1)} mm
                        </span>
                      </div>

                      <input
                        id="ring-diameter-slider"
                        type="range"
                        min={15.3}
                        max={19.8}
                        step={0.1}
                        value={diameterMm}
                        onChange={(e) => setDiameterMm(Number(e.target.value))}
                        className="w-full accent-[#566244] cursor-pointer"
                      />

                      <div className="flex flex-wrap gap-1.5">
                        {INDIAN_RING_SIZES.map((row) => {
                          const isMatch =
                            row.indianSize === matchedRing.indianSize;
                          return (
                            <button
                              key={row.indianSize}
                              type="button"
                              onClick={() => setDiameterMm(row.diameterMm)}
                              className={`rounded-full px-2.5 py-1 font-mono text-[11px] tabular-nums transition-colors ${
                                isMatch
                                  ? 'bg-[#566244] text-white'
                                  : 'bg-[#F5F3F0] text-[#45483F] hover:bg-[#EFEEEB]'
                              }`}
                            >
                              {row.diameterMm.toFixed(1)} mm
                            </button>
                          );
                        })}
                      </div>

                      {/* Matched Reference Card */}
                      <div className="grid grid-cols-3 gap-2 sm:gap-3 rounded-lg bg-[#FBF9F6] border border-[#C6C8BC] p-3 sm:p-3.5 text-center">
                        <div>
                          <span className="font-label text-[10px] uppercase tracking-wider text-[#7F552D] block">
                            Indian Size
                          </span>
                          <span className="font-headline text-headline-sm sm:text-headline-md text-[#1B1C1A] tabular-nums">
                            {matchedRing.indianSize}
                          </span>
                        </div>
                        <div className="border-x border-[#C6C8BC]">
                          <span className="font-label text-[10px] uppercase tracking-wider text-[#45483F] block">
                            Circumference
                          </span>
                          <span className="font-mono text-mono-sm sm:text-mono-md text-[#1B1C1A] tabular-nums">
                            {matchedRing.circumferenceMm.toFixed(1)} mm
                          </span>
                        </div>
                        <div>
                          <span className="font-label text-[10px] uppercase tracking-wider text-[#45483F] block">
                            US Size
                          </span>
                          <span className="font-mono text-mono-sm sm:text-mono-md text-[#1B1C1A] tabular-nums">
                            {matchedRing.usSize}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Compact Reference Table */}
                    <div className="rounded-xl bg-white border border-[#C6C8BC] overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#F5F3F0] border-b border-[#C6C8BC]">
                            <th className="py-2.5 px-4 font-label text-label-sm uppercase tracking-wider text-[#45483F]">
                              India
                            </th>
                            <th className="py-2.5 px-3 font-label text-label-sm uppercase tracking-wider text-[#45483F]">
                              Diameter
                            </th>
                            <th className="py-2.5 px-3 font-label text-label-sm uppercase tracking-wider text-[#45483F]">
                              Circumference
                            </th>
                            <th className="py-2.5 px-4 font-label text-label-sm uppercase tracking-wider text-[#45483F] text-right">
                              US
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#C6C8BC]">
                          {INDIAN_RING_SIZES.map((row) => {
                            const selected =
                              row.indianSize === matchedRing.indianSize;
                            return (
                              <tr
                                key={row.indianSize}
                                onClick={() => setDiameterMm(row.diameterMm)}
                                className={`cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#566244]/10 font-medium'
                                    : 'hover:bg-[#FBF9F6]'
                                }`}
                              >
                                <td className="py-2.5 px-4 font-mono text-mono-sm text-[#1B1C1A]">
                                  Size {row.indianSize}
                                </td>
                                <td className="py-2.5 px-3 font-mono text-mono-sm text-[#45483F] tabular-nums">
                                  {row.diameterMm.toFixed(1)} mm
                                </td>
                                <td className="py-2.5 px-3 font-mono text-mono-sm text-[#45483F] tabular-nums">
                                  {row.circumferenceMm.toFixed(1)} mm
                                </td>
                                <td className="py-2.5 px-4 font-mono text-mono-sm text-[#45483F] text-right tabular-nums">
                                  {row.usSize}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* 3-Step String Method */}
                    <div className="rounded-xl bg-[#EFEEEB] border border-[#C6C8BC] p-5 flex flex-col gap-3">
                      <h3 className="font-title text-title-md text-[#1B1C1A]">
                        3-Step At-Home Paper Strip Method
                      </h3>
                      <ol className="flex flex-col gap-2 font-body text-body-md text-[#45483F] list-decimal list-inside">
                        <li>
                          <strong className="text-[#1B1C1A]">Wrap:</strong> Cut a thin strip of paper or non-stretch string and wrap it comfortably around the base of your finger.
                        </li>
                        <li>
                          <strong className="text-[#1B1C1A]">Mark &amp; Measure:</strong> Mark where the strip overlaps and measure the length in millimetres against a ruler to find circumference.
                        </li>
                        <li>
                          <strong className="text-[#1B1C1A]">Match Above:</strong> Select the matching circumference row above to reveal your Indian ring size.
                        </li>
                      </ol>
                      <p className="inline-flex items-start gap-2 pt-2 border-t border-[#C6C8BC] font-body text-[13px] text-[#7F552D]">
                        <Sparkles className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Measure in the evening when fingers are warmest; if between sizes, size up.
                        </span>
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Necklace Length Pills */}
                    <div className="flex flex-wrap gap-2">
                      {NECKLACE_LENGTHS.map((item) => {
                        const isSelected = item.inches === selectedLength;
                        return (
                          <button
                            key={item.inches}
                            type="button"
                            onClick={() => setSelectedLength(item.inches)}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 font-label text-label-md transition-colors ${
                              isSelected
                                ? 'border-[#566244] bg-[#566244] text-white'
                                : 'border-[#C6C8BC] bg-white text-[#1B1C1A] hover:border-[#566244]'
                            }`}
                          >
                            <span className="font-mono">{item.inches}&quot;</span>
                            <span>{item.name}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Custom Minimalist SVG Neckline & Collarbone Silhouette */}
                    <div className="rounded-xl bg-white border border-[#C6C8BC] p-5 flex flex-col items-center gap-4">
                      <svg
                        viewBox="0 0 280 260"
                        className="w-full max-w-[280px] h-auto"
                        role="img"
                        aria-label="Visual necklace length chart across 14 to 24 inch drops"
                      >
                        {/* Minimalist Neck & Shoulder Silhouette */}
                        <path
                          d="M 114 14 L 112 72 Q 112 86 90 96 L 26 122 L 26 248 L 254 248 L 254 122 L 190 96 Q 168 86 168 72 L 166 14"
                          fill="#FBF9F6"
                          stroke="#C6C8BC"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                        {/* Subtle Collarbone Hints */}
                        <path
                          d="M 96 100 Q 120 108 135 104"
                          fill="none"
                          stroke="#C6C8BC"
                          strokeWidth="1"
                          strokeLinecap="round"
                        />
                        <path
                          d="M 184 100 Q 160 108 145 104"
                          fill="none"
                          stroke="#C6C8BC"
                          strokeWidth="1"
                          strokeLinecap="round"
                        />

                        {/* 5 Layered Necklace Arcs */}
                        {NECKLACE_LENGTHS.map((item) => {
                          const isSelected = item.inches === selectedLength;
                          return (
                            <g
                              key={item.inches}
                              onClick={() => setSelectedLength(item.inches)}
                              className="cursor-pointer"
                            >
                              <path
                                d={item.arcPath}
                                fill="none"
                                stroke={isSelected ? '#566244' : '#C7BFA2'}
                                strokeWidth={isSelected ? 3 : 1.5}
                                strokeLinecap="round"
                                className="transition-all duration-200"
                              />
                              <circle
                                cx={140}
                                cy={item.labelY}
                                r={isSelected ? 11 : 9}
                                fill={isSelected ? '#7F552D' : '#FBF9F6'}
                                stroke={isSelected ? '#7F552D' : '#C6C8BC'}
                                strokeWidth={1}
                              />
                              <text
                                x={140}
                                y={item.labelY + 3.5}
                                textAnchor="middle"
                                fontSize="9"
                                fill={isSelected ? '#FFFFFF' : '#45483F'}
                                className="font-mono select-none"
                              >
                                {item.inches}&quot;
                              </text>
                            </g>
                          );
                        })}
                      </svg>

                      <div className="w-full rounded-lg bg-[#FBF9F6] border border-[#C6C8BC] p-4 flex flex-col gap-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-title-md text-[#1B1C1A]">
                            {activeNecklace.inches}&quot; {activeNecklace.name}
                          </span>
                          <span className="font-mono text-mono-sm text-[#7F552D]">
                            {Math.round(activeNecklace.inches * 2.54)} cm
                          </span>
                        </div>
                        <p className="font-body text-body-md text-[#45483F]">
                          {activeNecklace.note}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
