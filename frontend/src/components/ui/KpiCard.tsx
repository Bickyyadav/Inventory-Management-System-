import type { ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  accent?: 'default' | 'emerald' | 'amber' | 'rose' | 'sky';
}

const accentStyles: Record<NonNullable<KpiCardProps['accent']>, string> = {
  default: 'border-white/10 bg-white/[0.025]',
  emerald: 'border-emerald-500/25 bg-emerald-950/15',
  amber: 'border-amber-500/25 bg-amber-950/15',
  rose: 'border-rose-500/25 bg-rose-950/15',
  sky: 'border-sky-500/25 bg-sky-950/15',
};

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  accent = 'default',
}: KpiCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border p-4 backdrop-blur-sm transition-all hover:border-white/20 ${accentStyles[accent]}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
      />
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
          ) : null}
        </div>
        {icon ? (
          <div className="rounded-xl border border-white/8 bg-white/[0.04] p-2.5 text-zinc-300">
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}
