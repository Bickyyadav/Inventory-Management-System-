'use client';

import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  Receipt,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { KpiCard } from '@/components/ui/KpiCard';
import { LowStockAlerts } from '@/features/dashboard/components/LowStockAlerts';
import { RecentTransactions } from '@/features/dashboard/components/RecentTransactions';
import { SalesPurchaseChart } from '@/features/dashboard/components/SalesPurchaseChart';
import { useDashboard } from '@/features/dashboard/hooks/useDashboard';
import { formatCurrency } from '@/lib/format';

export default function DashboardPage() {
  const { period, setPeriod, data, loading, error, reload } = useDashboard();

  const summary = data?.summary ?? {
    toReceive: 0,
    toGive: 0,
    extraExpense: 0,
    todayPurchase: 0,
    todaySales: 0,
    accountBalance: 0,
  };

  return (
    <AppShell
      title="Dashboard"
      actions={
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-2 text-xs font-medium text-zinc-100 shadow-[0_4px_20px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-all hover:border-amber-500/40 hover:bg-amber-500/10 hover:text-amber-200 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Data
        </button>
      }
    >
      {error ? (
        <div className="mb-6 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-3 text-sm text-rose-200">
          {error}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="To Receive"
          value={formatCurrency(summary.toReceive)}
          subtitle="Customer receivables"
          accent="emerald"
          icon={<ArrowDownLeft className="h-4 w-4 text-emerald-400" />}
        />
        <KpiCard
          label="To Give"
          value={formatCurrency(summary.toGive)}
          subtitle="Supplier payables"
          accent="amber"
          icon={<ArrowUpRight className="h-4 w-4 text-amber-400" />}
        />
        <KpiCard
          label="Extra Expense"
          value={formatCurrency(summary.extraExpense)}
          subtitle="Operational & utility costs"
          accent="rose"
          icon={<Receipt className="h-4 w-4 text-rose-400" />}
        />
        <KpiCard
          label="Today Purchase"
          value={formatCurrency(summary.todayPurchase)}
          subtitle="Raw materials purchased today"
          accent="sky"
          icon={<ShoppingBag className="h-4 w-4 text-sky-400" />}
        />
        <KpiCard
          label="Today Sales"
          value={formatCurrency(summary.todaySales)}
          subtitle="Blocks sold today"
          accent="emerald"
          icon={<TrendingUp className="h-4 w-4 text-emerald-400" />}
        />
        <KpiCard
          label="Account Balance"
          value={formatCurrency(summary.accountBalance)}
          subtitle="Cash, bank & wallet total"
          icon={<Landmark className="h-4 w-4 text-slate-300" />}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SalesPurchaseChart
            data={data?.salesPurchaseOverview ?? []}
            period={period}
            onPeriodChange={setPeriod}
          />
        </div>
        <div>
          <LowStockAlerts items={data?.lowStockAlerts ?? []} />
        </div>
      </div>

      <div className="mt-6">
        <RecentTransactions items={data?.recentTransactions ?? []} />
      </div>
    </AppShell>
  );
}
