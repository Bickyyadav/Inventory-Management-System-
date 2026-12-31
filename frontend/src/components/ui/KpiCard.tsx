import type { ReactNode } from 'react';

interface KpiCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon?: ReactNode;
  accent?: 'default' | 'emerald' | 'amber' | 'rose' | 'sky';
}

const accentStyles: Record<NonNullable<KpiCardProps['accent']>, string> = {
  default: 'border-slate-800 bg-slate-900/70',
  emerald: 'border-emerald-500/30 bg-emerald-950/20',
  amber: 'border-amber-500/30 bg-amber-950/20',
  rose: 'border-rose-500/30 bg-rose-950/20',
  sky: 'border-sky-500/30 bg-sky-950/20',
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
      className={`rounded-xl border p-4 transition-colors hover:border-slate-700 ${accentStyles[accent]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-100">
            {value}
          </p>
          {subtitle ? (
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          ) : null}
        </div>
        {icon ? (
          <div className="rounded-lg bg-slate-800/80 p-2 text-slate-300">
            {icon}
          </div>
        ) : null}
      </div>
    </div>
  );
}
