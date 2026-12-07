'use client';

import React, { useMemo } from 'react';
import { X, BarChart3, CheckCircle2, CircleDot, Tag } from 'lucide-react';
import type { PMField, PMItem } from '@/lib/types';
import { getOptionColorStyles, getSingleSelectOptions } from '../utils';

interface InsightsModalProps {
  isOpen: boolean;
  projectTitle: string;
  fields: PMField[];
  items: PMItem[];
  onClose: () => void;
}

export default function InsightsModal({
  isOpen,
  projectTitle,
  fields,
  items,
  onClose,
}: InsightsModalProps) {
  const statusField = useMemo(
    () => fields.find((f) => f.is_system || f.name.toLowerCase() === 'status'),
    [fields]
  );

  const priorityField = useMemo(
    () => fields.find((f) => f.field_type === 'single_select' && f.id !== statusField?.id),
    [fields, statusField]
  );

  const stats = useMemo(() => {
    const total = items.length;
    const open = items.filter((i) => i.state === 'open').length;
    const closed = items.filter((i) => i.state === 'closed').length;
    const completionPct = total > 0 ? Math.round((closed / total) * 100) : 0;

    const statusCounts: Array<{ label: string; count: number; color: string }> = [];
    if (statusField) {
      const opts = getSingleSelectOptions(statusField);
      opts.forEach((opt) => {
        const cnt = items.filter((i) => String(i.field_values?.[String(statusField.id)] || '') === opt.id).length;
        statusCounts.push({ label: opt.name, count: cnt, color: getOptionColorStyles(opt.color).dot });
      });
      const unset = items.filter((i) => !i.field_values?.[String(statusField.id)]).length;
      if (unset > 0) {
        statusCounts.push({ label: 'No Status', count: unset, color: 'var(--ghp-fg-subtle)' });
      }
    }

    const priorityCounts: Array<{ label: string; count: number; color: string }> = [];
    if (priorityField) {
      const opts = getSingleSelectOptions(priorityField);
      opts.forEach((opt) => {
        const cnt = items.filter((i) => String(i.field_values?.[String(priorityField.id)] || '') === opt.id).length;
        priorityCounts.push({ label: opt.name, count: cnt, color: getOptionColorStyles(opt.color).dot });
      });
      const unset = items.filter((i) => !i.field_values?.[String(priorityField.id)]).length;
      if (unset > 0) {
        priorityCounts.push({ label: `No ${priorityField.name}`, count: unset, color: 'var(--ghp-fg-subtle)' });
      }
    }

    const labelMap = new Map<string, { name: string; color: string; count: number }>();
    items.forEach((item) => {
      (item.labels || []).forEach((lbl) => {
        const existing = labelMap.get(lbl.name);
        if (existing) existing.count++;
        else labelMap.set(lbl.name, { name: lbl.name, color: lbl.color, count: 1 });
      });
    });

    return {
      total,
      open,
      closed,
      completionPct,
      statusCounts,
      priorityCounts,
      labels: Array.from(labelMap.values()).sort((a, b) => b.count - a.count),
    };
  }, [items, statusField, priorityField]);

  if (!isOpen) return null;

  const maxStatus = Math.max(1, ...stats.statusCounts.map((s) => s.count));
  const maxPriority = Math.max(1, ...stats.priorityCounts.map((s) => s.count));

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="ghp-overlay w-full max-w-3xl rounded-xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b ghp-border ghp-subtle">
          <div className="flex items-center gap-2">
            <BarChart3 size={16} style={{ color: 'var(--ghp-accent)' }} />
            <h2 className="text-base font-semibold ghp-text">Insights · {projectTitle}</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-md ghp-btn-ghost">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto ghp-scroll space-y-6 ghp-surface">
          {/* Summary KPI Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border ghp-border ghp-subtle p-3.5">
              <div className="text-[11px] ghp-text-muted font-medium">Total items</div>
              <div className="text-2xl font-bold ghp-text mt-1 tabular-nums">{stats.total}</div>
            </div>
            <div className="rounded-lg border ghp-border ghp-subtle p-3.5">
              <div className="text-[11px] ghp-text-muted font-medium flex items-center gap-1">
                <CircleDot size={12} style={{ color: 'var(--ghp-open)' }} /> Open
              </div>
              <div className="text-2xl font-bold mt-1 tabular-nums" style={{ color: 'var(--ghp-open)' }}>
                {stats.open}
              </div>
            </div>
            <div className="rounded-lg border ghp-border ghp-subtle p-3.5">
              <div className="text-[11px] ghp-text-muted font-medium flex items-center gap-1">
                <CheckCircle2 size={12} style={{ color: 'var(--ghp-done)' }} /> Closed
              </div>
              <div className="text-2xl font-bold mt-1 tabular-nums" style={{ color: 'var(--ghp-done)' }}>
                {stats.closed}
              </div>
            </div>
            <div className="rounded-lg border ghp-border ghp-subtle p-3.5">
              <div className="text-[11px] ghp-text-muted font-medium">Completion rate</div>
              <div className="text-2xl font-bold ghp-text mt-1 tabular-nums">{stats.completionPct}%</div>
            </div>
          </div>

          {/* Stacked Status Distribution Bar */}
          {stats.statusCounts.length > 0 && stats.total > 0 && (
            <div className="rounded-lg border ghp-border p-4 space-y-3">
              <div className="text-sm font-semibold ghp-text">Status chart</div>
              <div className="h-3 rounded-full overflow-hidden flex gap-0.5" style={{ backgroundColor: 'var(--ghp-border-muted)' }}>
                {stats.statusCounts
                  .filter((s) => s.count > 0)
                  .map((s) => (
                    <div
                      key={s.label}
                      title={`${s.label}: ${s.count}`}
                      style={{
                        width: `${(s.count / stats.total) * 100}%`,
                        backgroundColor: s.color,
                      }}
                    />
                  ))}
              </div>
              <div className="space-y-2 pt-2">
                {stats.statusCounts.map((s) => (
                  <div key={s.label} className="flex items-center gap-3 text-xs">
                    <div className="w-28 truncate ghp-text font-medium flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      <span className="truncate">{s.label}</span>
                    </div>
                    <div className="flex-1 h-5 rounded overflow-hidden ghp-subtle">
                      <div
                        className="h-full rounded transition-all"
                        style={{
                          width: `${(s.count / maxStatus) * 100}%`,
                          backgroundColor: s.color,
                          opacity: 0.85,
                        }}
                      />
                    </div>
                    <span className="w-8 text-right font-semibold tabular-nums ghp-text">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Priority / Secondary Field Chart */}
          {priorityField && stats.priorityCounts.length > 0 && (
            <div className="rounded-lg border ghp-border p-4 space-y-3">
              <div className="text-sm font-semibold ghp-text">Items by {priorityField.name}</div>
              <div className="space-y-2">
                {stats.priorityCounts.map((s) => (
                  <div key={s.label} className="flex items-center gap-3 text-xs">
                    <div className="w-28 truncate ghp-text font-medium flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                      <span className="truncate">{s.label}</span>
                    </div>
                    <div className="flex-1 h-5 rounded overflow-hidden ghp-subtle">
                      <div
                        className="h-full rounded transition-all"
                        style={{
                          width: `${(s.count / maxPriority) * 100}%`,
                          backgroundColor: s.color,
                          opacity: 0.85,
                        }}
                      />
                    </div>
                    <span className="w-8 text-right font-semibold tabular-nums ghp-text">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Labels Breakdown */}
          {stats.labels.length > 0 && (
            <div className="rounded-lg border ghp-border p-4 space-y-3">
              <div className="text-sm font-semibold ghp-text flex items-center gap-1.5">
                <Tag size={14} className="ghp-text-muted" /> Labels distribution
              </div>
              <div className="flex flex-wrap gap-2">
                {stats.labels.map((lbl) => (
                  <div
                    key={lbl.name}
                    className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border ghp-border ghp-subtle text-xs"
                  >
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: lbl.color }} />
                    <span className="font-medium ghp-text">{lbl.name}</span>
                    <span className="ghp-text-muted font-semibold tabular-nums">{lbl.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
