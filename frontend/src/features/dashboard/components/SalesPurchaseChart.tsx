'use client';

import { formatCurrency } from '@/lib/format';
import type {
  DashboardPeriod,
  SalesPurchasePoint,
} from '../types/dashboard.types';

interface SalesPurchaseChartProps {
  data: SalesPurchasePoint[];
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
}

const periodOptions: { value: DashboardPeriod; label: string }[] = [
  { value: 'day', label: 'Day' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

export function SalesPurchaseChart({
  data,
  period,
  onPeriodChange,
}: SalesPurchaseChartProps) {
  const maxValue = Math.max(
    1,
    ...data.flatMap((point) => [point.sales, point.purchase]),
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">
            Sales &amp; Purchase Overview
          </h2>
          <p className="text-xs text-zinc-400">
            Comparison of block sales vs raw material purchases
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/40 p-1">
          {periodOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onPeriodChange(option.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                period === option.value
                  ? 'bg-amber-500 text-zinc-950 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-5 text-xs text-zinc-400">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" />
          Sales
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
          Purchase
        </span>
      </div>

      <div className="relative mt-6 grid h-56 grid-cols-5 gap-3 sm:grid-cols-6 md:grid-cols-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between"
        >
          <div className="border-t border-dashed border-white/6" />
          <div className="border-t border-dashed border-white/6" />
          <div className="border-t border-dashed border-white/6" />
          <div className="border-t border-white/10" />
        </div>

        {data.length === 0 ? (
          <div className="col-span-full flex items-center justify-center text-sm text-zinc-500">
            No sales or purchase data for this period.
          </div>
        ) : (
          data.map((point) => {
            const salesHeight = Math.max(
              5,
              Math.round((point.sales / maxValue) * 100),
            );
            const purchaseHeight = Math.max(
              5,
              Math.round((point.purchase / maxValue) * 100),
            );
            return (
              <div
                key={point.label}
                className="group relative z-10 flex flex-col items-center justify-end gap-2"
              >
                <div className="flex h-44 w-full items-end justify-center gap-1.5">
                  <div
                    title={`Sales: ${formatCurrency(point.sales)}`}
                    style={{ height: `${salesHeight}%` }}
                    className="w-3.5 rounded-t-md bg-gradient-to-t from-emerald-600/80 to-emerald-400 transition-all group-hover:brightness-110"
                  />
                  <div
                    title={`Purchase: ${formatCurrency(point.purchase)}`}
                    style={{ height: `${purchaseHeight}%` }}
                    className="w-3.5 rounded-t-md bg-gradient-to-t from-sky-600/80 to-sky-400 transition-all group-hover:brightness-110"
                  />
                </div>
                <span className="text-[11px] font-medium text-zinc-400 group-hover:text-zinc-200">
                  {point.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
