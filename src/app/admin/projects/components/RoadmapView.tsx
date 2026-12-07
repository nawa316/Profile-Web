'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Plus, Crosshair, Diamond } from 'lucide-react';
import type { PMField, PMItem, PMRoadmapZoom, PMView } from '@/lib/types';
import {
  formatShortDate,
  getOptionById,
  getOptionColorStyles,
} from '../utils';
import { AssigneeStack, ItemStatusIcon } from './ItemStatusIcon';

interface RoadmapViewProps {
  items: PMItem[];
  fields: PMField[];
  view: PMView;
  onSelectItem: (item: PMItem) => void;
  onCreateItem: (
    title: string,
    presetFieldValues?: Record<string, string | number | null>
  ) => Promise<void>;
  onUpdateItem: (itemId: number, patch: Partial<PMItem>) => Promise<void>;
  onUpdateView: (patch: Partial<PMView>) => Promise<void>;
}

const DAY_MS = 24 * 60 * 60 * 1000;

function parseYMD(val: string | number | null | undefined): Date | null {
  if (!val) return null;
  const s = String(val).slice(0, 10);
  const d = new Date(s + 'T00:00:00');
  return isNaN(d.getTime()) ? null : d;
}

function toYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, days: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + days);
  return copy;
}

function diffDays(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / DAY_MS);
}

const ZOOM_PX: Record<PMRoadmapZoom, number> = {
  month: 30,
  quarter: 12,
  year: 4.5,
};

export default function RoadmapView({
  items,
  fields,
  view,
  onSelectItem,
  onCreateItem,
  onUpdateItem,
  onUpdateView,
}: RoadmapViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [quickTitle, setQuickTitle] = useState('');
  const [creating, setCreating] = useState(false);

  // Drag / Resize state
  const [dragState, setDragState] = useState<{
    itemId: number;
    mode: 'move' | 'resize-left' | 'resize-right';
    originX: number;
    origStart: Date;
    origEnd: Date;
    currentDeltaDays: number;
  } | null>(null);

  const dateFields = useMemo(
    () => fields.filter((f) => f.field_type === 'date'),
    [fields]
  );

  const startField = useMemo(() => {
    if (view.roadmap_start_field_id) {
      const found = dateFields.find((f) => f.id === view.roadmap_start_field_id);
      if (found) return found;
    }
    return dateFields.find((f) => f.name.toLowerCase().includes('start')) || dateFields[0] || null;
  }, [dateFields, view.roadmap_start_field_id]);

  const endField = useMemo(() => {
    if (view.roadmap_end_field_id) {
      const found = dateFields.find((f) => f.id === view.roadmap_end_field_id);
      if (found) return found;
    }
    return (
      dateFields.find((f) => f.id !== startField?.id) ||
      dateFields[1] ||
      dateFields[0] ||
      null
    );
  }, [dateFields, startField, view.roadmap_end_field_id]);

  const statusField = useMemo(
    () => fields.find((f) => f.is_system || f.name.toLowerCase() === 'status'),
    [fields]
  );

  const zoom: PMRoadmapZoom = view.roadmap_zoom || 'month';
  const pxPerDay = ZOOM_PX[zoom];

  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  // Timeline window: 60 days before earliest date (or today - 60) to 180 days after latest date (or today + 180)
  const { timelineStart, totalDays, months } = useMemo(() => {
    let minD = addDays(today, -60);
    let maxD = addDays(today, 180);

    items.forEach((item) => {
      const s = startField ? parseYMD(item.field_values?.[String(startField.id)]) : null;
      const e = endField ? parseYMD(item.field_values?.[String(endField.id)]) : null;
      if (s && s < minD) minD = addDays(s, -30);
      if (e && e > maxD) maxD = addDays(e, 45);
      if (s && s > maxD) maxD = addDays(s, 45);
    });

    // Align start to 1st of month
    const start = new Date(minD.getFullYear(), minD.getMonth(), 1);
    const end = new Date(maxD.getFullYear(), maxD.getMonth() + 1, 0);
    const days = diffDays(end, start) + 1;

    const monthList: Array<{ label: string; startOffsetDays: number; daysInMonth: number; year: number; month: number }> = [];
    let cursor = new Date(start);
    while (cursor <= end) {
      const y = cursor.getFullYear();
      const m = cursor.getMonth();
      const daysInMonth = new Date(y, m + 1, 0).getDate();
      monthList.push({
        label: cursor.toLocaleDateString('en-US', { month: zoom === 'year' ? 'short' : 'long', year: 'numeric' }),
        startOffsetDays: diffDays(cursor, start),
        daysInMonth,
        year: y,
        month: m,
      });
      cursor = new Date(y, m + 1, 1);
    }

    return { timelineStart: start, totalDays: days, months: monthList };
  }, [items, startField, endField, today, zoom]);

  const totalWidth = Math.max(800, Math.round(totalDays * pxPerDay));
  const todayOffsetPx = diffDays(today, timelineStart) * pxPerDay;

  const scrollToToday = () => {
    if (!scrollRef.current) return;
    const containerW = scrollRef.current.clientWidth;
    scrollRef.current.scrollTo({
      left: Math.max(0, todayOffsetPx - containerW * 0.3),
      behavior: 'smooth',
    });
  };

  useEffect(() => {
    // Scroll to today on mount or zoom change
    if (scrollRef.current) {
      const containerW = scrollRef.current.clientWidth;
      scrollRef.current.scrollLeft = Math.max(0, todayOffsetPx - containerW * 0.25);
    }
  }, [zoom, todayOffsetPx]);

  // Global mouse move / up for bar dragging and resizing
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: MouseEvent) => {
      const dx = e.clientX - dragState.originX;
      const deltaDays = Math.round(dx / pxPerDay);
      setDragState((prev) => (prev ? { ...prev, currentDeltaDays: deltaDays } : null));
    };

    const handleUp = async () => {
      const state = dragState;
      setDragState(null);
      if (!state || state.currentDeltaDays === 0 || !startField || !endField) return;

      const item = items.find((i) => i.id === state.itemId);
      if (!item) return;

      let nextStart = state.origStart;
      let nextEnd = state.origEnd;

      if (state.mode === 'move') {
        nextStart = addDays(state.origStart, state.currentDeltaDays);
        nextEnd = addDays(state.origEnd, state.currentDeltaDays);
      } else if (state.mode === 'resize-left') {
        nextStart = addDays(state.origStart, state.currentDeltaDays);
        if (nextStart > nextEnd) nextStart = nextEnd;
      } else if (state.mode === 'resize-right') {
        nextEnd = addDays(state.origEnd, state.currentDeltaDays);
        if (nextEnd < nextStart) nextEnd = nextStart;
      }

      const nextFV = { ...(item.field_values || {}) };
      nextFV[String(startField.id)] = toYMD(nextStart);
      nextFV[String(endField.id)] = toYMD(nextEnd);
      await onUpdateItem(item.id, { field_values: nextFV });
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [dragState, pxPerDay, startField, endField, items, onUpdateItem]);

  const handleTrackClick = async (item: PMItem, e: React.MouseEvent<HTMLDivElement>) => {
    if (!startField || !endField) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const dayOffset = Math.max(0, Math.floor(clickX / pxPerDay));
    const startDate = addDays(timelineStart, dayOffset);
    const endDate = addDays(startDate, 7);

    const nextFV = { ...(item.field_values || {}) };
    nextFV[String(startField.id)] = toYMD(startDate);
    nextFV[String(endField.id)] = toYMD(endDate);
    await onUpdateItem(item.id, { field_values: nextFV });
  };

  const handleQuickAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    setCreating(true);
    try {
      const fv: Record<string, string | number | null> = {};
      if (startField && endField) {
        fv[String(startField.id)] = toYMD(today);
        fv[String(endField.id)] = toYMD(addDays(today, 7));
      }
      await onCreateItem(quickTitle.trim(), fv);
      setQuickTitle('');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden ghp-surface">
      {/* Roadmap Sub-toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b ghp-border ghp-subtle text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={scrollToToday}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium ghp-btn"
          >
            <Crosshair size={13} />
            Today
          </button>

          {dateFields.length > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md ghp-btn">
              <Calendar size={13} className="ghp-text-muted" />
              <span className="ghp-text-muted">Dates:</span>
              <select
                value={startField?.id ?? ''}
                onChange={(e) =>
                  onUpdateView({ roadmap_start_field_id: Number(e.target.value) || null })
                }
                className="ghp-input-bare text-xs font-medium cursor-pointer"
                title="Start date field"
              >
                {dateFields.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
              <span className="ghp-text-muted">→</span>
              <select
                value={endField?.id ?? ''}
                onChange={(e) =>
                  onUpdateView({ roadmap_end_field_id: Number(e.target.value) || null })
                }
                className="ghp-input-bare text-xs font-medium cursor-pointer"
                title="Target date field"
              >
                {dateFields.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 rounded-md border ghp-border p-0.5 ghp-surface">
          {(['month', 'quarter', 'year'] as PMRoadmapZoom[]).map((z) => (
            <button
              key={z}
              type="button"
              onClick={() => onUpdateView({ roadmap_zoom: z })}
              className="px-2.5 py-1 rounded text-xs capitalize transition-colors"
              style={{
                backgroundColor: zoom === z ? 'var(--ghp-selected)' : 'transparent',
                color: zoom === z ? 'var(--ghp-accent)' : 'var(--ghp-fg-muted)',
                fontWeight: zoom === z ? 600 : 400,
              }}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Timeline */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sticky Sidebar */}
        <div className="w-[260px] sm:w-[300px] shrink-0 border-r ghp-border flex flex-col ghp-surface z-10">
          <div className="h-[52px] px-3 flex items-center justify-between border-b ghp-border ghp-subtle text-xs font-semibold ghp-text-muted shrink-0">
            <span>Items ({items.length})</span>
            <span className="text-[11px] font-normal">Drag bars to schedule</span>
          </div>

          <div className="flex-1 overflow-y-auto ghp-scroll divide-y ghp-border-muted">
            {items.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="h-11 px-3 flex items-center gap-2 ghp-row-hover cursor-pointer"
              >
                <ItemStatusIcon type={item.item_type} state={item.state} size={14} />
                <span className="text-xs font-medium ghp-text truncate flex-1">{item.title}</span>
                <span className="text-[10px] ghp-text-subtle tabular-nums shrink-0">
                  #{item.item_number}
                </span>
              </div>
            ))}

            {/* Quick Add */}
            <form onSubmit={handleQuickAdd} className="h-11 px-3 flex items-center gap-2">
              <Plus size={14} className="ghp-text-muted shrink-0" />
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                disabled={creating}
                placeholder="Add item to roadmap..."
                className="w-full text-xs ghp-input-bare"
              />
            </form>
          </div>
        </div>

        {/* Right Scrollable Gantt Grid */}
        <div ref={scrollRef} className="flex-1 overflow-auto ghp-scroll relative">
          <div style={{ width: totalWidth }} className="relative min-h-full">
            {/* Timeline Calendar Header */}
            <div className="sticky top-0 z-20 h-[52px] border-b ghp-border ghp-subtle relative select-none">
              {months.map((m) => {
                const left = m.startOffsetDays * pxPerDay;
                const width = m.daysInMonth * pxPerDay;
                return (
                  <div
                    key={`${m.year}-${m.month}`}
                    style={{ left, width }}
                    className="absolute top-0 bottom-0 border-r ghp-border flex flex-col justify-between px-2 py-1"
                  >
                    <span className="text-xs font-semibold ghp-text truncate">{m.label}</span>
                    {zoom === 'month' && (
                      <div className="flex items-center text-[10px] ghp-text-subtle">
                        {Array.from({ length: m.daysInMonth }).map((_, idx) => {
                          const dayNum = idx + 1;
                          return (
                            <span
                              key={dayNum}
                              style={{ width: pxPerDay }}
                              className="text-center shrink-0 tabular-nums"
                            >
                              {dayNum % 2 === 1 ? dayNum : ''}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {zoom === 'quarter' && (
                      <div className="flex justify-between text-[10px] ghp-text-subtle pr-1">
                        <span>1</span>
                        <span>8</span>
                        <span>15</span>
                        <span>22</span>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Today pill in header */}
              <div
                style={{ left: todayOffsetPx }}
                className="absolute bottom-0 -translate-x-1/2 z-30 pointer-events-none"
              >
                <span
                  className="px-1.5 py-0.5 rounded text-[9px] font-bold text-white uppercase tracking-wider"
                  style={{ backgroundColor: 'var(--ghp-accent)' }}
                >
                  Today
                </span>
              </div>
            </div>

            {/* Vertical Month Grid Lines */}
            <div className="absolute inset-0 top-[52px] pointer-events-none">
              {months.map((m) => (
                <div
                  key={`grid-${m.year}-${m.month}`}
                  style={{ left: m.startOffsetDays * pxPerDay }}
                  className="absolute top-0 bottom-0 border-l ghp-border-muted"
                />
              ))}

              {/* Vertical Today Marker Line */}
              <div
                style={{
                  left: todayOffsetPx,
                  backgroundColor: 'var(--ghp-accent)',
                }}
                className="absolute top-0 bottom-0 w-[2px] opacity-75 z-10"
              />
            </div>

            {/* Item Rows */}
            <div className="divide-y ghp-border-muted relative">
              {items.map((item) => {
                const rawStart = startField ? parseYMD(item.field_values?.[String(startField.id)]) : null;
                const rawEnd = endField ? parseYMD(item.field_values?.[String(endField.id)]) : null;

                const isBeingDragged = dragState?.itemId === item.id;
                let displayStart = rawStart || rawEnd;
                let displayEnd = rawEnd || rawStart;

                if (isBeingDragged && dragState) {
                  if (dragState.mode === 'move') {
                    displayStart = addDays(dragState.origStart, dragState.currentDeltaDays);
                    displayEnd = addDays(dragState.origEnd, dragState.currentDeltaDays);
                  } else if (dragState.mode === 'resize-left') {
                    displayStart = addDays(dragState.origStart, dragState.currentDeltaDays);
                    if (displayStart > dragState.origEnd) displayStart = dragState.origEnd;
                    displayEnd = dragState.origEnd;
                  } else if (dragState.mode === 'resize-right') {
                    displayStart = dragState.origStart;
                    displayEnd = addDays(dragState.origEnd, dragState.currentDeltaDays);
                    if (displayEnd < dragState.origStart) displayEnd = dragState.origStart;
                  }
                }

                const statusOpt = statusField
                  ? getOptionById(statusField, item.field_values?.[String(statusField.id)])
                  : undefined;
                const colorStyles = getOptionColorStyles(statusOpt?.color || 'BLUE');

                const hasSinglePoint =
                  displayStart && displayEnd && toYMD(displayStart) === toYMD(displayEnd);

                let barLeft = 0;
                let barWidth = 0;
                if (displayStart && displayEnd) {
                  const s = displayStart <= displayEnd ? displayStart : displayEnd;
                  const e = displayStart <= displayEnd ? displayEnd : displayStart;
                  barLeft = diffDays(s, timelineStart) * pxPerDay;
                  barWidth = Math.max(pxPerDay, (diffDays(e, s) + 1) * pxPerDay);
                }

                return (
                  <div
                    key={item.id}
                    className="h-11 relative group"
                    onClick={(e) => {
                      if (!displayStart && !displayEnd) {
                        handleTrackClick(item, e);
                      }
                    }}
                  >
                    {displayStart && displayEnd ? (
                      hasSinglePoint ? (
                        <div
                          style={{ left: barLeft }}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setDragState({
                              itemId: item.id,
                              mode: 'move',
                              originX: e.clientX,
                              origStart: displayStart!,
                              origEnd: displayEnd!,
                              currentDeltaDays: 0,
                            });
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            onSelectItem(item);
                          }}
                          title={`${item.title} (${formatShortDate(toYMD(displayStart))})`}
                          className="absolute top-1/2 -translate-y-1/2 flex items-center gap-1.5 cursor-grab active:cursor-grabbing z-10"
                        >
                          <Diamond
                            size={16}
                            fill={colorStyles.dot}
                            style={{ color: colorStyles.dot }}
                          />
                          <span className="text-[11px] font-medium ghp-text whitespace-nowrap">
                            {item.title}
                          </span>
                        </div>
                      ) : (
                        <div
                          style={{
                            left: barLeft,
                            width: barWidth,
                            backgroundColor: colorStyles.bg,
                            borderColor: colorStyles.dot,
                            color: colorStyles.fg,
                          }}
                          onMouseDown={(e) => {
                            e.stopPropagation();
                            setDragState({
                              itemId: item.id,
                              mode: 'move',
                              originX: e.clientX,
                              origStart: displayStart!,
                              origEnd: displayEnd!,
                              currentDeltaDays: 0,
                            });
                          }}
                          onDoubleClick={(e) => {
                            e.stopPropagation();
                            onSelectItem(item);
                          }}
                          title={`${item.title}\n${formatShortDate(toYMD(displayStart))} → ${formatShortDate(toYMD(displayEnd))}\nDrag to move, drag edges to resize, double-click to open`}
                          className="absolute top-1.5 bottom-1.5 rounded-md border flex items-center px-2 gap-1.5 cursor-grab active:cursor-grabbing select-none z-10 overflow-hidden shadow-sm"
                        >
                          {/* Left Resize Handle */}
                          <div
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              setDragState({
                                itemId: item.id,
                                mode: 'resize-left',
                                originX: e.clientX,
                                origStart: displayStart!,
                                origEnd: displayEnd!,
                                currentDeltaDays: 0,
                              });
                            }}
                            className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-black/15"
                          />

                          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: colorStyles.dot }} />
                          <span className="text-[11px] font-semibold truncate flex-1">
                            {item.title}
                          </span>
                          {barWidth > 120 && <AssigneeStack assignees={item.assignees} max={2} />}

                          {/* Right Resize Handle */}
                          <div
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              setDragState({
                                itemId: item.id,
                                mode: 'resize-right',
                                originX: e.clientX,
                                origStart: displayStart!,
                                origEnd: displayEnd!,
                                currentDeltaDays: 0,
                              });
                            }}
                            className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-black/15"
                          />
                        </div>
                      )
                    ) : (
                      <div className="h-full flex items-center px-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                        <span className="text-[11px] ghp-text-muted italic">
                          Click anywhere on this row to schedule dates
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
              {/* Spacer row matching quick-add */}
              <div className="h-11" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
