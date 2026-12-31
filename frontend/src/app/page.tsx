import {
  ArrowRight,
  Boxes,
  Layers,
  ShieldCheck,
  TrendingUp,
  UserCog,
  Users,
} from 'lucide-react';
import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#06080c] text-zinc-100">
      {/* Full-bleed low-key atmospheric lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lowkey-grid opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/4 h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-amber-500/12 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-120px] bottom-[-140px] h-[460px] w-[560px] rounded-full bg-amber-600/8 blur-[150px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#06080c]/40 to-[#06080c]"
      />

      {/* Top minimal bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-6 sm:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/10 text-amber-400 shadow-[0_0_24px_rgba(245,158,11,0.18)]">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">
              BlockWorks ERP
            </p>
            <p className="text-[11px] tracking-wider text-zinc-500 uppercase">
              Block Inventory System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
          >
            Dashboard
          </Link>
          <Link
            href="/parties"
            className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-zinc-950 shadow-[0_0_25px_rgba(245,158,11,0.28)] transition-colors hover:bg-amber-400"
          >
            Parties
          </Link>
        </div>
      </header>

      {/* Full-bleed hero */}
      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-88px)] w-full max-w-7xl flex-col justify-center px-6 pb-16 pt-6 sm:px-10">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left hero copy */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 text-xs font-medium text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
              Block Manufacturing &amp; Ledger Control
            </div>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.08]">
              Command your{' '}
              <span className="bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400 bg-clip-text text-transparent">
                block inventory
              </span>{' '}
              in one dark studio.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400">
              Track suppliers, customers, opening balances, party ledgers, daily
              block sales, raw material purchases, and low-stock alerts with
              clarity and speed.
            </p>

            {/* Feature pills */}
            <div className="mt-8 grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 backdrop-blur-sm">
                <Users className="h-4 w-4 text-amber-400" />
                <p className="mt-2 text-xs font-semibold text-zinc-200">
                  Parties &amp; Ledgers
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Suppliers &amp; customers
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 backdrop-blur-sm">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
                <p className="mt-2 text-xs font-semibold text-zinc-200">
                  Cashflow KPIs
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Receive, give &amp; balance
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3.5 backdrop-blur-sm">
                <Layers className="h-4 w-4 text-sky-400" />
                <p className="mt-2 text-xs font-semibold text-zinc-200">
                  Stock Alerts
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Reorder level warnings
                </p>
              </div>
            </div>
          </div>

          {/* Right low-key role entry panel */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-white/10 bg-zinc-950/80 p-7 shadow-[0_25px_80px_rgba(0,0,0,0.85)] backdrop-blur-xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent"
              />

              <p className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                Select Workspace Role
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Choose your access level to enter BlockWorks ERP
              </p>

              <div className="mt-6 space-y-3.5">
                <Link
                  href="/dashboard"
                  className="group relative flex items-center justify-between overflow-hidden rounded-2xl border border-amber-500/35 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent p-5 transition-all hover:border-amber-400/70 hover:shadow-[0_0_35px_rgba(245,158,11,0.16)]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
                      <ShieldCheck className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-white">Admin</p>
                      <p className="text-xs text-zinc-400">
                        Full access to Dashboard, Parties, Ledger &amp; Settings
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-amber-300 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/dashboard"
                  className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.02] p-5 transition-all hover:border-white/25 hover:bg-white/[0.05]"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-300">
                      <UserCog className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-base font-semibold text-white">Staff</p>
                      <p className="text-xs text-zinc-400">
                        Daily sales, purchases &amp; block stock tracking
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-zinc-400 transition-transform group-hover:translate-x-1 group-hover:text-white" />
                </Link>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-4 text-xs text-zinc-500">
                <span>Direct shortcut</span>
                <Link
                  href="/parties"
                  className="font-medium text-amber-300 hover:text-amber-200"
                >
                  Open /parties &rarr;
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
