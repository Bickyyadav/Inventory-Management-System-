'use client';

import { AlertTriangle } from 'lucide-react';
import type { LowStockAlertItem } from '../types/dashboard.types';

export function LowStockAlerts({ items }: { items: LowStockAlertItem[] }) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Low Stock Alerts
          </h2>
          <p className="text-xs text-slate-400">
            Blocks &amp; raw materials at or below reorder level
          </p>
        </div>
        <span className="rounded-full bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300">
          {items.length}
        </span>
      </div>

      <div className="mt-4 space-y-2.5">
        {items.length === 0 ? (
          <div className="rounded-xl border border-slate-800/80 bg-slate-950/40 p-4 text-center text-xs text-slate-400">
            All tracked block &amp; material stock levels are healthy.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-950/10 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
                <div>
                  <p className="text-sm font-medium text-slate-100">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-400">
                    SKU: {item.sku} • Reorder: {item.reorderLevel} {item.unit}
                  </p>
                </div>
              </div>
              <span className="text-sm font-semibold text-rose-300">
                {item.currentStock} {item.unit}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
