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
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Sales &amp; Purchase Overview
          </h2>
          <p className="text-xs text-slate-400">
            Comparison of sales vs purchases
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-1">
          {periodOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onPeriodChange(option.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                period === option.value
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-5 text-xs text-slate-400">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
          Sales
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-400" />
          Purchase
        </span>
      </div>

      <div className="mt-6 grid h-56 grid-cols-5 gap-3 sm:grid-cols-6 md:grid-cols-7">
        {data.length === 0 ? (
          <div className="col-span-full flex items-center justify-center text-sm text-slate-500">
            No sales or purchase data for this period.
          </div>
        ) : (
          data.map((point) => {
            const salesHeight = Math.max(
              4,
              Math.round((point.sales / maxValue) * 100),
            );
            const purchaseHeight = Math.max(
              4,
              Math.round((point.purchase / maxValue) * 100),
            );
            return (
              <div
                key={point.label}
                className="flex flex-col items-center justify-end gap-2"
              >
                <div className="flex h-44 w-full items-end justify-center gap-1.5">
                  <div
                    title={`Sales: ${formatCurrency(point.sales)}`}
                    style={{ height: `${salesHeight}%` }}
                    className="w-3.5 rounded-t-md bg-emerald-400/90 transition-all hover:bg-emerald-300"
                  />
                  <div
                    title={`Purchase: ${formatCurrency(point.purchase)}`}
                    style={{ height: `${purchaseHeight}%` }}
                    className="w-3.5 rounded-t-md bg-sky-400/90 transition-all hover:bg-sky-300"
                  />
                </div>
                <span className="text-[11px] font-medium text-slate-400">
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
