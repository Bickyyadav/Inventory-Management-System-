'use client';

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import type { LowStockAlertItem } from '../types/dashboard.types';

export function LowStockAlerts({ items }: { items: LowStockAlertItem[] }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Low Stock Alerts
          </h2>
          <p className="text-xs text-zinc-400">
            Blocks &amp; raw materials at or below reorder level
          </p>
        </div>
        <span className="rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300 tabular-nums">
          {items.length}
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-white/8 bg-black/25 p-6 text-center">
            <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            <p className="text-xs text-zinc-400">
              All tracked block &amp; material stock levels are healthy.
            </p>
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-950/15 px-3.5 py-2.5 transition-colors hover:border-rose-500/35"
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    {item.name}
                  </p>
                  <p className="text-xs text-zinc-400">
                    SKU: {item.sku} &bull; Reorder: {item.reorderLevel}{' '}
                    {item.unit}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-rose-300 tabular-nums">
                {item.currentStock} {item.unit}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
