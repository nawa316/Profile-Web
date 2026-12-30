'use client';

import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  icon: LucideIcon;
  title: string;
  value: number | string;
  subtitle?: string;
  color?: 'blue' | 'purple' | 'indigo';
}

export default function StatsCard({
  icon: Icon,
  title,
  value,
  subtitle,
  color = 'blue',
}: StatsCardProps) {
  const badgeClasses = {
    blue: 'bg-[#6b8af6]/15 border-[#6b8af6]/30 text-[#4f6ef2] dark:text-[#8ba6ff]',
    purple: 'bg-purple-500/15 border-purple-500/30 text-purple-700 dark:text-purple-300',
    indigo: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-700 dark:text-indigo-300',
  };

  return (
    <div className="glass-card-interactive rounded-2xl p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {title}
          </p>
          <p className="text-3xl font-bold text-[var(--text-primary)] mt-2 tabular-nums">
            {value}
          </p>
          {subtitle && (
            <p className="text-xs text-[var(--text-muted)] mt-1.5">{subtitle}</p>
          )}
        </div>

        <div
          className={`p-3 rounded-xl border ${badgeClasses[color]} shrink-0`}
        >
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}
