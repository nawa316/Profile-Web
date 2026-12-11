'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  MoreHorizontal,
  MessageSquare,
  CheckSquare,
  Calendar,
  Trash2,
  CheckCircle2,
  CircleDot,
  Copy,
  Repeat,
  Settings,
} from 'lucide-react';
import type { PMColor, PMField, PMItem, PMView } from '@/lib/types';
import {
  PM_COLORS,
  formatShortDate,
  getChecklistStats,
  getIterationById,
  getIterationOptions,
  getOptionById,
  getOptionColorStyles,
  getSingleSelectOptions,
} from '../utils';
import { AssigneeStack, ColorDot, ItemStatusIcon, LabelPill, OptionPill } from './ItemStatusIcon';

interface BoardViewProps {
  items: PMItem[];
  fields: PMField[];
  view: PMView;
  onSelectItem: (item: PMItem) => void;
  onCreateItem: (
    title: string,
    presetFieldValues?: Record<string, string | number | null>
  ) => Promise<void>;
  onUpdateItem: (itemId: number, patch: Partial<PMItem>) => Promise<void>;
  onDeleteItem: (itemId: number) => Promise<void>;
  onDuplicateItem: (item: PMItem) => Promise<void>;
  onAddColumnOption: (field: PMField, name: string, color: PMColor) => Promise<void>;
  onOpenFieldSettings: (fieldId: number) => void;
}

interface BoardColumn {
  id: string; // optionId or '__none__'
  optionId: string | null;
  title: string;
  description?: string;
  color?: PMColor;
  items: PMItem[];
}

export default function BoardView({
  items,
  fields,
  view,
  onSelectItem,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onAddColumnOption,
  onOpenFieldSettings,
}: BoardViewProps) {
  const [addingInCol, setAddingInCol] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const [dragItemId, setDragItemId] = useState<number | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);
  const [dragOverCardId, setDragOverCardId] = useState<number | null>(null);
  const [cardMenu, setCardMenu] = useState<{
    item: PMItem;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!cardMenu) return;
    const closeOnScroll = () => setCardMenu(null);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [cardMenu]);

  const [addingColumn, setAddingColumn] = useState(false);
  const [newColName, setNewColName] = useState('');
  const [newColColor, setNewColColor] = useState<PMColor>('BLUE');

  // Column field defaults to view.group_by_field_id, else Status field
  const columnField = useMemo(() => {
    if (view.group_by_field_id) {
      const f = fields.find((x) => x.id === view.group_by_field_id);
      if (f && (f.field_type === 'single_select' || f.field_type === 'iteration')) return f;
    }
    return (
      fields.find((f) => f.is_system || f.name.toLowerCase() === 'status') ||
      fields.find((f) => f.field_type === 'single_select') ||
      null
    );
  }, [view.group_by_field_id, fields]);

  const columns = useMemo<BoardColumn[]>(() => {
    if (!columnField) return [];
    const cols: BoardColumn[] = [];

    const unsetItems = items.filter((i) => !i.field_values?.[String(columnField.id)]);
    if (unsetItems.length > 0) {
      cols.push({
        id: '__none__',
        optionId: null,
        title: `No ${columnField.name}`,
        description: `Items without a ${columnField.name.toLowerCase()}`,
        color: 'GRAY',
        items: unsetItems,
      });
    }

    if (columnField.field_type === 'single_select') {
      getSingleSelectOptions(columnField).forEach((opt) => {
        cols.push({
          id: opt.id,
          optionId: opt.id,
          title: opt.name,
          description: opt.description,
          color: opt.color,
          items: items.filter((i) => String(i.field_values?.[String(columnField.id)] || '') === opt.id),
        });
      });
    } else if (columnField.field_type === 'iteration') {
      getIterationOptions(columnField).forEach((iter) => {
        cols.push({
          id: iter.id,
          optionId: iter.id,
          title: iter.title,
          description: `${iter.start_date} (${iter.duration}d)`,
          color: 'BLUE',
          items: items.filter((i) => String(i.field_values?.[String(columnField.id)] || '') === iter.id),
        });
      });
    }

    return cols;
  }, [columnField, items]);

  const visibleCardFields = useMemo(() => {
    const visible = view.visible_fields || [];
    return fields.filter(
      (f) => f.id !== columnField?.id && visible.includes(`field:${f.id}`)
    );
  }, [fields, columnField, view.visible_fields]);

  const handleQuickCreate = async (col: BoardColumn) => {
    const title = newItemTitle.trim();
    if (!title) {
      setAddingInCol(null);
      return;
    }
    setCreating(true);
    try {
      const fv: Record<string, string | number | null> = {};
      if (columnField && col.optionId) {
        fv[String(columnField.id)] = col.optionId;
      }
      await onCreateItem(title, fv);
      setNewItemTitle('');
    } finally {
      setCreating(false);
    }
  };

  const handleDropOnColumn = async (col: BoardColumn, beforeCardId?: number | null) => {
    if (!dragItemId || !columnField) {
      setDragItemId(null);
      setDragOverColId(null);
      setDragOverCardId(null);
      return;
    }

    const dragged = items.find((i) => i.id === dragItemId);
    if (!dragged) return;

    const nextFieldValues = { ...(dragged.field_values || {}) };
    if (col.optionId) {
      nextFieldValues[String(columnField.id)] = col.optionId;
    } else {
      delete nextFieldValues[String(columnField.id)];
    }

    // Calculate new position
    const targetList = col.items.filter((i) => i.id !== dragged.id);
    let newPos = dragged.position;
    if (beforeCardId) {
      const idx = targetList.findIndex((i) => i.id === beforeCardId);
      if (idx === 0) {
        newPos = targetList[0].position - 500;
      } else if (idx > 0) {
        newPos = (targetList[idx - 1].position + targetList[idx].position) / 2;
      }
    } else {
      newPos =
        targetList.length > 0
          ? targetList[targetList.length - 1].position + 1000
          : 1000;
    }

    setDragItemId(null);
    setDragOverColId(null);
    setDragOverCardId(null);

    await onUpdateItem(dragged.id, {
      field_values: nextFieldValues,
      position: newPos,
    });
  };

  const handleAddColumn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!columnField || !newColName.trim()) return;
    await onAddColumnOption(columnField, newColName.trim(), newColColor);
    setNewColName('');
    setAddingColumn(false);
  };

  if (!columnField) {
    return (
      <div className="flex-1 flex items-center justify-center p-10 ghp-inset">
        <p className="text-sm ghp-text-muted">
          Create a Single Select field (such as Status) to use the Board view.
        </p>
      </div>
    );
  }

  return (
    <div
      className="flex-1 overflow-x-auto overflow-y-hidden ghp-inset p-4 ghp-scroll"
      onClick={() => setCardMenu(null)}
      onScroll={() => setCardMenu(null)}
    >
      <div className="flex items-start gap-3 h-full min-h-[520px]">
        {columns.map((col) => {
          const isColDragOver = dragOverColId === col.id;
          return (
            <div
              key={col.id}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverColId(col.id);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                  if (dragOverColId === col.id) setDragOverColId(null);
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                handleDropOnColumn(col, dragOverCardId);
              }}
              className="w-[320px] shrink-0 max-h-full flex flex-col rounded-lg border ghp-subtle transition-colors"
              style={{
                borderColor: isColDragOver ? 'var(--ghp-accent)' : 'var(--ghp-border)',
                boxShadow: isColDragOver ? '0 0 0 1px var(--ghp-accent)' : undefined,
              }}
            >
              {/* Column Header */}
              <div className="px-3 pt-3 pb-2 shrink-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ColorDot color={col.color} size={13} hollow />
                    <h3 className="text-sm font-semibold ghp-text truncate">{col.title}</h3>
                    <span className="px-1.5 py-0.5 rounded-full text-[11px] font-medium ghp-surface border ghp-border ghp-text-muted tabular-nums">
                      {col.items.length}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenFieldSettings(columnField.id)}
                    className="p-1 rounded ghp-btn-ghost"
                    title={`Configure ${columnField.name} options`}
                  >
                    <Settings size={13} />
                  </button>
                </div>
                {col.description && (
                  <p className="text-[11px] ghp-text-muted mt-1 line-clamp-1">
                    {col.description}
                  </p>
                )}
              </div>

              {/* Cards Container */}
              <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-2 ghp-scroll min-h-[120px]">
                {col.items.map((item) => {
                  const checklist = getChecklistStats(item.body);
                  const isDragging = dragItemId === item.id;
                  const isCardTarget = dragOverCardId === item.id && dragItemId !== item.id;

                  return (
                    <div
                      key={item.id}
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        setDragItemId(item.id);
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setDragOverColId(col.id);
                        setDragOverCardId(item.id);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDropOnColumn(col, item.id);
                      }}
                      onDragEnd={() => {
                        setDragItemId(null);
                        setDragOverColId(null);
                        setDragOverCardId(null);
                      }}
                      onClick={() => onSelectItem(item)}
                      className="group relative rounded-md p-3 ghp-card cursor-pointer select-none"
                      style={{
                        opacity: isDragging ? 0.4 : 1,
                        boxShadow: isCardTarget ? '0 -2px 0 0 var(--ghp-accent)' : undefined,
                      }}
                    >
                      {/* Top Metadata Row */}
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-1.5 text-[11px] ghp-text-muted">
                          <ItemStatusIcon type={item.item_type} state={item.state} size={14} />
                          <span className="tabular-nums">
                            {item.item_type === 'draft' ? 'Draft' : `#${item.item_number}`}
                          </span>
                          {item.item_type === 'draft' && (
                            <span className="tabular-nums">#{item.item_number}</span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <AssigneeStack assignees={item.assignees} max={3} />
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (cardMenu?.item.id === item.id) {
                                setCardMenu(null);
                                return;
                              }
                              const rect = e.currentTarget.getBoundingClientRect();
                              const menuH = 116;
                              const openUp = rect.bottom + menuH > window.innerHeight - 12;
                              setCardMenu({
                                item,
                                top: openUp ? rect.top - menuH - 4 : rect.bottom + 4,
                                left: Math.max(8, rect.right - 160),
                              });
                            }}
                            className="p-0.5 rounded ghp-btn-ghost opacity-50 group-hover:opacity-100 transition-opacity"
                            aria-label="Item options"
                          >
                            <MoreHorizontal size={14} />
                          </button>
                        </div>
                      </div>

                      {/* Title */}
                      <div className="text-[13px] font-medium ghp-text leading-snug mb-2 break-words">
                        {item.title}
                      </div>

                      {/* Labels & Field Badges */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(item.labels || []).map((lbl) => (
                          <LabelPill key={lbl.name} label={lbl} compact />
                        ))}

                        {visibleCardFields.map((field) => {
                          const raw = item.field_values?.[String(field.id)];
                          if (raw === undefined || raw === null || raw === '') return null;

                          if (field.field_type === 'single_select') {
                            const opt = getOptionById(field, raw);
                            if (!opt) return null;
                            return <OptionPill key={field.id} option={opt} compact />;
                          }
                          if (field.field_type === 'iteration') {
                            const iter = getIterationById(field, raw);
                            if (!iter) return null;
                            return (
                              <span
                                key={field.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ghp-border ghp-subtle ghp-text-muted"
                              >
                                <Repeat size={10} />
                                {iter.title}
                              </span>
                            );
                          }
                          if (field.field_type === 'date') {
                            return (
                              <span
                                key={field.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ghp-border ghp-subtle ghp-text-muted"
                              >
                                <Calendar size={10} />
                                {formatShortDate(raw)}
                              </span>
                            );
                          }
                          return (
                            <span
                              key={field.id}
                              className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] border ghp-border ghp-subtle ghp-text-muted"
                            >
                              {field.name}: {String(raw)}
                            </span>
                          );
                        })}
                      </div>

                      {/* Footer Indicators (checklist + comments) */}
                      {(checklist.total > 0 || (item.comment_count ?? 0) > 0) && (
                        <div className="flex items-center gap-3 mt-2 pt-2 border-t ghp-border-muted text-[11px] ghp-text-muted">
                          {checklist.total > 0 && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <CheckSquare size={12} />
                              {checklist.checked} of {checklist.total}
                            </span>
                          )}
                          {(item.comment_count ?? 0) > 0 && (
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <MessageSquare size={12} />
                              {item.comment_count}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Column Footer "+ Add item" */}
              <div className="p-2 border-t ghp-border-muted shrink-0">
                {addingInCol === col.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleQuickCreate(col);
                    }}
                    className="space-y-1.5"
                  >
                    <input
                      type="text"
                      value={newItemTitle}
                      onChange={(e) => setNewItemTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') {
                          setAddingInCol(null);
                          setNewItemTitle('');
                        }
                      }}
                      placeholder="Enter a title for this item..."
                      className="w-full px-2.5 py-1.5 text-xs rounded-md ghp-input"
                      autoFocus
                    />
                    <div className="flex items-center gap-1.5">
                      <button
                        type="submit"
                        disabled={creating || !newItemTitle.trim()}
                        className="px-2.5 py-1 rounded text-xs font-medium ghp-btn-primary disabled:opacity-50"
                      >
                        Add item
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAddingInCol(null);
                          setNewItemTitle('');
                        }}
                        className="px-2 py-1 rounded text-xs ghp-btn-ghost"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingInCol(col.id);
                      setNewItemTitle('');
                    }}
                    className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium ghp-btn-ghost"
                  >
                    <Plus size={14} />
                    <span>Add item</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {/* Add Column Button (for single_select field) */}
        {columnField.field_type === 'single_select' && (
          <div className="w-[280px] shrink-0">
            {addingColumn ? (
              <form
                onSubmit={handleAddColumn}
                className="rounded-lg border ghp-border ghp-subtle p-3 space-y-2.5"
              >
                <div className="text-xs font-semibold ghp-text">New {columnField.name} column</div>
                <input
                  type="text"
                  value={newColName}
                  onChange={(e) => setNewColName(e.target.value)}
                  placeholder="Column name..."
                  className="w-full px-2.5 py-1.5 text-xs rounded-md ghp-input"
                  autoFocus
                />
                <div className="flex items-center gap-1.5">
                  {PM_COLORS.map((c) => {
                    const s = getOptionColorStyles(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setNewColColor(c)}
                        className="w-5 h-5 rounded-full flex items-center justify-center border"
                        style={{
                          backgroundColor: s.bg,
                          borderColor: newColColor === c ? s.dot : 'transparent',
                          boxShadow: newColColor === c ? `0 0 0 1px ${s.dot}` : 'none',
                        }}
                      >
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.dot }} />
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="submit"
                    disabled={!newColName.trim()}
                    className="px-3 py-1 rounded text-xs font-medium ghp-btn-primary disabled:opacity-50"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setAddingColumn(false)}
                    className="px-2.5 py-1 rounded text-xs ghp-btn-ghost"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingColumn(true)}
                className="w-10 h-10 rounded-lg border border-dashed ghp-border ghp-subtle hover:border-solid flex items-center justify-center ghp-text-muted hover:ghp-text transition-colors"
                title={`Add new ${columnField.name} column`}
              >
                <Plus size={18} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Fixed-position Card Action Menu (never clipped by column scroll) */}
      {cardMenu && (
        <>
          <div
            className="fixed inset-0 z-[105]"
            onClick={(e) => {
              e.stopPropagation();
              setCardMenu(null);
            }}
          />
          <div
            className="fixed w-40 rounded-lg py-1 z-[110] ghp-overlay"
            style={{ top: cardMenu.top, left: cardMenu.left }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                const target = cardMenu.item;
                setCardMenu(null);
                onUpdateItem(target.id, {
                  state: target.state === 'open' ? 'closed' : 'open',
                });
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
            >
              {cardMenu.item.state === 'open' ? (
                <>
                  <CheckCircle2 size={13} /> Close item
                </>
              ) : (
                <>
                  <CircleDot size={13} /> Reopen item
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                const target = cardMenu.item;
                setCardMenu(null);
                onDuplicateItem(target);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
            >
              <Copy size={13} /> Duplicate
            </button>
            <div className="my-1 border-t ghp-border-muted" />
            <button
              type="button"
              onClick={() => {
                const target = cardMenu.item;
                setCardMenu(null);
                onDeleteItem(target.id);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-row-hover"
              style={{ color: 'var(--ghp-danger)' }}
            >
              <Trash2 size={13} /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
