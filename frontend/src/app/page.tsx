import { Boxes, ShieldCheck, UserCog } from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0f17] p-6 text-slate-100">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/70 shadow-2xl md:grid-cols-2">
        <div className="flex flex-col justify-between border-b border-slate-800 bg-slate-950/60 p-8 md:border-r md:border-b-0">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400">
              <Boxes className="h-6 w-6" />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-100">
                BlockWorks ERP
              </p>
              <p className="text-xs text-slate-400">
                Block Inventory &amp; Accounting
              </p>
            </div>
          </div>

          <div className="my-8">
            <h1 className="text-3xl font-bold tracking-tight text-slate-100">
              Block Manufacturing &amp; Inventory Control
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Track suppliers, customers, party ledgers, daily block sales, raw
              material purchases, and low stock alerts in one place.
            </p>
          </div>

          <p className="text-xs text-slate-500">
            Select a role to enter the workspace
          </p>
        </div>

        <div className="flex flex-col justify-center gap-4 p-8">
          <h2 className="text-sm font-semibold tracking-wide text-slate-400 uppercase">
            Sign in as
          </h2>

          <Link
            href="/dashboard"
            className="group flex items-center justify-between rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 transition-all hover:border-amber-400 hover:bg-amber-500/20"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-amber-500/20 p-3 text-amber-300">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-100">Admin</p>
                <p className="text-xs text-slate-400">
                  Full access to Dashboard, Parties, Ledger &amp; Settings
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-amber-300 group-hover:translate-x-0.5 transition-transform">
              Enter &rarr;
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="group flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-950/60 p-5 transition-all hover:border-slate-700 hover:bg-slate-900"
          >
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-slate-800 p-3 text-slate-300">
                <UserCog className="h-6 w-6" />
              </div>
              <div>
                <p className="text-base font-semibold text-slate-100">Staff</p>
                <p className="text-xs text-slate-400">
                  Daily operations, sales, purchases &amp; stock tracking
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-400 group-hover:translate-x-0.5 transition-transform">
              Enter &rarr;
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
