'use client';

import { formatCurrency, formatDate } from '@/lib/format';
import type { RecentTransactionItem } from '../types/dashboard.types';

const typeBadgeStyles: Record<RecentTransactionItem['type'], string> = {
  SALE: 'bg-emerald-500/15 text-emerald-300',
  PURCHASE: 'bg-sky-500/15 text-sky-300',
  PAYMENT_IN: 'bg-teal-500/15 text-teal-300',
  PAYMENT_OUT: 'bg-amber-500/15 text-amber-300',
  INCOME: 'bg-emerald-500/15 text-emerald-300',
  EXPENSE: 'bg-rose-500/15 text-rose-300',
};

export function RecentTransactions({
  items,
}: {
  items: RecentTransactionItem[];
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Recent Transactions
          </h2>
          <p className="text-xs text-slate-400">
            Latest sales, purchases, payments, and expenses
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <th className="pb-3 font-medium">Reference</th>
              <th className="pb-3 font-medium">Type</th>
              <th className="pb-3 font-medium">Party / Description</th>
              <th className="pb-3 font-medium">Date</th>
              <th className="pb-3 text-right font-medium">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-6 text-center text-xs text-slate-500"
                >
                  No recent transactions recorded yet.
                </td>
              </tr>
            ) : (
              items.map((tx) => (
                <tr key={`${tx.type}-${tx.id}`} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono text-xs text-slate-200">
                    {tx.reference}
                  </td>
                  <td className="py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium ${typeBadgeStyles[tx.type]}`}
                    >
                      {tx.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 text-slate-200">{tx.partyName}</td>
                  <td className="py-3 text-xs text-slate-400">
                    {formatDate(tx.date)}
                  </td>
                  <td className="py-3 text-right font-medium text-slate-100">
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
