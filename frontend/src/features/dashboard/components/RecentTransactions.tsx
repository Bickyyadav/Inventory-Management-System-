'use client';

import { formatCurrency, formatDate } from '@/lib/format';
import type { RecentTransactionItem } from '../types/dashboard.types';

const typeBadgeStyles: Record<RecentTransactionItem['type'], string> = {
  SALE: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  PURCHASE: 'border-sky-500/30 bg-sky-500/15 text-sky-300',
  PAYMENT_IN: 'border-teal-500/30 bg-teal-500/15 text-teal-300',
  PAYMENT_OUT: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  INCOME: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  EXPENSE: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
};

export function RecentTransactions({
  items,
}: {
  items: RecentTransactionItem[];
}) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-5 backdrop-blur-sm">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white">
            Recent Transactions
          </h2>
          <p className="text-xs text-zinc-400">
            Latest sales, purchases, payments, and expenses
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/8 text-[11px] tracking-wider text-zinc-400 uppercase">
              <th className="pb-3 font-medium">Reference</th>
              <th className="pb-3 font-medium">Type</th>
              <th className="pb-3 font-medium">Party / Description</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/6">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-8 text-center text-xs text-zinc-500"
                >
                  No recent transactions recorded yet.
                </td>
              </tr>
            ) : (
              items.map((tx) => (
                <tr
                  key={`${tx.type}-${tx.id}`}
                  className="transition-colors hover:bg-white/[0.03]"
                >
                  <td className="py-3 font-mono text-xs text-zinc-200">
                    {tx.reference}
                  </td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${typeBadgeStyles[tx.type]}`}
                    >
                      {tx.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 text-zinc-200">{tx.partyName}</td>
                  <td className="py-3 text-xs text-zinc-400">
                    {formatDate(tx.date)}
                  </td>
                  <td className="py-3 text-right font-medium text-white tabular-nums">
                    {formatCurrency(tx.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
