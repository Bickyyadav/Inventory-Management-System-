'use client';

import {
  Boxes,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/parties', label: 'Parties', icon: Users },
  { href: '/products', label: 'Product Mapping', icon: Package },
];

export function AppShell({
  title,
  subtitle,
  eyebrow = 'Workspace',
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="relative flex min-h-screen bg-[#06080c] text-zinc-100">
      {/* Low-key ambient spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top_left,rgba(245,158,11,0.09),transparent_55%)]"
      />

      <aside className="relative z-10 hidden w-64 shrink-0 flex-col border-r border-white/8 bg-[#090d14] md:flex">
        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-white">
              BlockWorks ERP
            </p>
            <p className="text-[11px] text-zinc-500">Block Inventory</p>
          </div>
        </div>

        <div className="px-4 pt-4 pb-2">
          <p className="px-2 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
            Navigation
          </p>
        </div>

        <nav className="flex-1 space-y-1 px-3">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white/[0.08] text-white'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-white/8 p-3 pb-14">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            Switch Role
          </Link>

          <div className="flex items-center gap-2.5 rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2.5">
            <ShieldCheck className="h-4 w-4 text-zinc-400" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-zinc-200">
                Admin Studio
              </p>
              <p className="text-[10px] text-zinc-500">Full Access</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="relative z-10 flex min-w-0 flex-1 flex-col">
        {/* Full-bleed low-key compact header */}
        <header className="relative overflow-hidden border-b border-white/8 bg-gradient-to-r from-[#0e131d] via-[#090d14] to-[#06080c] px-6 py-3.5 sm:px-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 lowkey-grid opacity-35"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-10 h-40 w-[420px] rounded-full bg-amber-500/12 blur-[90px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -bottom-24 h-30 w-72 rounded-full bg-sky-500/8 blur-[90px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-400/25 to-transparent"
          />

          <div className="relative flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold tracking-widest text-amber-300 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#f59e0b]" />
                  {eyebrow}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400">
                  <CalendarDays className="h-3 w-3 text-zinc-400" />
                  {todayLabel}
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h1 className="bg-gradient-to-r from-white via-zinc-100 to-zinc-400 bg-clip-text text-xl font-semibold tracking-tight text-transparent sm:text-2xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="text-xs text-zinc-400">{subtitle}</p>
                ) : null}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 md:hidden">
                {navItems.map((item) => {
                  const active = pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        active
                          ? 'bg-amber-500/20 text-amber-300'
                          : 'bg-white/[0.04] text-zinc-300'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
              {actions}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
