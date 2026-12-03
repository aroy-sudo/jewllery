'use client';

import { useState } from 'react';
import { formatINR } from '@/lib/format';
import type { DailyRevenuePoint } from '@/lib/queries/admin';

export function RevenueChart({ data }: { data: DailyRevenuePoint[] }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const total14DayRevenue = data.reduce((sum, d) => sum + d.revenueInPaise, 0);
  const total14DayOrders = data.reduce((sum, d) => sum + d.orderCount, 0);
  const maxRevenue = Math.max(...data.map((d) => d.revenueInPaise), 1);

  const activePoint =
    hoveredIndex !== null ? (data[hoveredIndex] ?? null) : null;

  const chartHeight = 160;
  const barWidth = 26;
  const gap = 14;
  const svgWidth = data.length * barWidth + (data.length - 1) * gap;

  return (
    <div className="rounded-xl bg-white border border-[#C6C8BC] p-4 sm:p-6 flex flex-col gap-5 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="font-label text-label-md uppercase tracking-widest text-[#7F552D]">
            14-Day Revenue Trend
          </span>
          <div className="flex flex-wrap items-baseline gap-2.5 sm:gap-3">
            <h2 className="font-headline text-headline-md text-[#1B1C1A] tabular-nums">
              {formatINR(total14DayRevenue)}
            </h2>
            <span className="font-mono text-mono-sm text-[#45483F] tabular-nums">
              {total14DayOrders}{' '}
              {total14DayOrders === 1 ? 'valid order' : 'valid orders'}
            </span>
          </div>
        </div>

        <div
          aria-live="polite"
          className="rounded-lg border border-[#C6C8BC] bg-[#FBF9F6] px-3.5 py-2 w-full sm:w-auto sm:min-w-[210px]"
        >
          {activePoint ? (
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-[11px] uppercase tracking-wider text-[#7F552D]">
                {activePoint.fullDate}
              </span>
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-mono-md text-[#1B1C1A] tabular-nums">
                  {formatINR(activePoint.revenueInPaise)}
                </span>
                <span className="font-body text-[12px] text-[#45483F] tabular-nums">
                  {activePoint.orderCount}{' '}
                  {activePoint.orderCount === 1 ? 'order' : 'orders'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              <span className="font-label text-[11px] uppercase tracking-wider text-[#76786E]">
                Daily Breakdown
              </span>
              <span className="font-body text-[12px] text-[#45483F]">
                Tap or hover a bar to inspect date totals
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Responsive SVG Bar Chart */}
      <div className="w-full overflow-x-auto no-scrollbar pb-1">
        <div className="min-w-[420px] sm:min-w-[460px]">
          <svg
            viewBox={`0 0 ${svgWidth} ${chartHeight + 28}`}
            className="w-full h-48 overflow-visible"
            role="img"
            aria-label="14-day daily net revenue bar chart"
          >
            {/* Baseline */}
            <line
              x1={0}
              y1={chartHeight}
              x2={svgWidth}
              y2={chartHeight}
              stroke="#C6C8BC"
              strokeWidth={1}
            />

            {data.map((point, index) => {
              const x = index * (barWidth + gap);
              const ratio = point.revenueInPaise / maxRevenue;
              const rawHeight = Math.round(ratio * (chartHeight - 16));
              const barHeight =
                point.revenueInPaise > 0 ? Math.max(rawHeight, 8) : 3;
              const y = chartHeight - barHeight;
              const isHovered = hoveredIndex === index;
              const fill =
                point.revenueInPaise === 0
                  ? '#E4E2DF'
                  : isHovered
                    ? '#7F552D'
                    : '#566244';

              return (
                <g
                  key={point.dateKey}
                  tabIndex={0}
                  onClick={() =>
                    setHoveredIndex((prev) => (prev === index ? null : index))
                  }
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onFocus={() => setHoveredIndex(index)}
                  onBlur={() => setHoveredIndex(null)}
                  className="cursor-pointer outline-none"
                >
                  <title>
                    {`${point.fullDate}: ${formatINR(point.revenueInPaise)} (${point.orderCount} ${
                      point.orderCount === 1 ? 'order' : 'orders'
                    })`}
                  </title>

                  {/* Invisible taller hit area for easy hovering on zero/low days */}
                  <rect
                    x={x - 3}
                    y={0}
                    width={barWidth + 6}
                    height={chartHeight}
                    fill="transparent"
                  />

                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barHeight}
                    rx={4}
                    fill={fill}
                    className="transition-colors duration-150"
                  />

                  {(index === 0 ||
                    index === 6 ||
                    index === data.length - 1 ||
                    isHovered) && (
                    <text
                      x={x + barWidth / 2}
                      y={chartHeight + 18}
                      textAnchor="middle"
                      fill={isHovered ? '#1B1C1A' : '#76786E'}
                      fontSize="10"
                      className="font-mono select-none"
                    >
                      {point.shortLabel}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
}
