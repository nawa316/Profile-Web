'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  CircleDot,
  Trash2,
  Copy,
  Maximize2,
  GripVertical,
  Calendar,
  Hash,
  Type,
  ListChecks,
  Repeat,
  Tag,
  Users,
  Check,
  MessageSquare,
} from 'lucide-react';
import type { PMColor, PMField, PMItem, PMLabel, PMView } from '@/lib/types';
import {
  DEFAULT_LABELS,
  LABEL_COLOR_SWATCHES,
  formatIterationRange,
  formatShortDate,
  getChecklistStats,
  getIterationById,
  getIterationOptions,
  getOptionById,
  getSingleSelectOptions,
} from '../utils';
import { AssigneeStack, ColorDot, ItemStatusIcon, LabelPill, OptionPill } from './ItemStatusIcon';

interface TableViewProps {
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
  onOpenNewField: () => void;
}

type CellEditorKey = `${number}:${string}`;

function FieldHeaderIcon({ type }: { type: string }) {
  switch (type) {
    case 'single_select':
      return <ListChecks size={13} className="ghp-text-muted shrink-0" />;
    case 'date':
      return <Calendar size={13} className="ghp-text-muted shrink-0" />;
    case 'number':
      return <Hash size={13} className="ghp-text-muted shrink-0" />;
    case 'iteration':
      return <Repeat size={13} className="ghp-text-muted shrink-0" />;
    case 'assignees':
      return <Users size={13} className="ghp-text-muted shrink-0" />;
    case 'labels':
      return <Tag size={13} className="ghp-text-muted shrink-0" />;
    default:
      return <Type size={13} className="ghp-text-muted shrink-0" />;
  }
}

export default function TableView({
  items,
  fields,
  view,
  onSelectItem,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onDuplicateItem,
  onOpenNewField,
}: TableViewProps) {
  const [activeCell, setActiveCell] = useState<CellEditorKey | null>(null);
  const [editingTitleId, setEditingTitleId] = useState<number | null>(null);
  const [editingTitleVal, setEditingTitleVal] = useState('');
  const [rowMenu, setRowMenu] = useState<{
    item: PMItem;
    top: number;
    left: number;
  } | null>(null);

  useEffect(() => {
    if (!rowMenu) return;
    const closeOnScroll = () => setRowMenu(null);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [rowMenu]);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [quickAddValues, setQuickAddValues] = useState<Record<string, string>>({});
  const [creatingGroupKey, setCreatingGroupKey] = useState<string | null>(null);
  const [dragItemId, setDragItemId] = useState<number | null>(null);
  const [dragOverRowId, setDragOverRowId] = useState<number | null>(null);

  // Inline label / assignee quick inputs
  const [assigneeInput, setAssigneeInput] = useState('');
  const [customLabelName, setCustomLabelName] = useState('');
  const [customLabelColor, setCustomLabelColor] = useState(LABEL_COLOR_SWATCHES[0]);

  const tableContainerRef = useRef<HTMLDivElement>(null);

  const columns = useMemo(() => {
    const visible = view.visible_fields || [];
    const cols: Array<
      | { kind: 'assignees'; key: 'assignees'; label: string }
      | { kind: 'labels'; key: 'labels'; label: string }
      | { kind: 'field'; key: string; label: string; field: PMField }
    > = [];

    visible.forEach((key) => {
      if (key === 'assignees') {
        cols.push({ kind: 'assignees', key: 'assignees', label: 'Assignees' });
      } else if (key === 'labels') {
        cols.push({ kind: 'labels', key: 'labels', label: 'Labels' });
      } else if (key.startsWith('field:')) {
        const fId = parseInt(key.replace('field:', ''), 10);
        const field = fields.find((f) => f.id === fId);
        if (field) {
          cols.push({ kind: 'field', key, label: field.name, field });
        }
      }
    });
    return cols;
  }, [view.visible_fields, fields]);

  const groupField = useMemo(() => {
    if (!view.group_by_field_id) return null;
    return fields.find((f) => f.id === view.group_by_field_id) || null;
  }, [view.group_by_field_id, fields]);

  const groups = useMemo(() => {
    if (!groupField) {
      return [{ key: '__all__', label: '', color: undefined as PMColor | undefined, optionId: null as string | null, items }];
    }

    const result: Array<{
      key: string;
      label: string;
      color?: PMColor;
      optionId: string | null;
      items: PMItem[];
    }> = [];

    if (groupField.field_type === 'single_select') {
      const opts = getSingleSelectOptions(groupField);
      opts.forEach((opt) => {
        result.push({
          key: opt.id,
          label: opt.name,
          color: opt.color,
          optionId: opt.id,
          items: items.filter((i) => String(i.field_values?.[String(groupField.id)] || '') === opt.id),
        });
      });
      const unset = items.filter((i) => !i.field_values?.[String(groupField.id)]);
      result.push({
        key: '__none__',
        label: `No ${groupField.name}`,
        color: 'GRAY',
        optionId: null,
        items: unset,
      });
    } else if (groupField.field_type === 'iteration') {
      const iters = getIterationOptions(groupField);
      iters.forEach((it) => {
        result.push({
          key: it.id,
          label: `${it.title} (${formatIterationRange(it)})`,
          color: 'BLUE',
          optionId: it.id,
          items: items.filter((i) => String(i.field_values?.[String(groupField.id)] || '') === it.id),
        });
      });
      const unset = items.filter((i) => !i.field_values?.[String(groupField.id)]);
      result.push({
        key: '__none__',
        label: `No ${groupField.name}`,
        color: 'GRAY',
        optionId: null,
        items: unset,
      });
    } else {
      return [{ key: '__all__', label: '', color: undefined, optionId: null, items }];
    }
    return result;
  }, [groupField, items]);

  const handleQuickAdd = async (groupKey: string, presetOptionId: string | null) => {
    const val = (quickAddValues[groupKey] || '').trim();
    if (!val) return;
    setCreatingGroupKey(groupKey);
    try {
      const fieldValues: Record<string, string | number | null> = {};
      if (groupField && presetOptionId) {
        fieldValues[String(groupField.id)] = presetOptionId;
      } else {
        // Default new item to first status option if Status field exists
        const statusField = fields.find((f) => f.is_system || f.name.toLowerCase() === 'status');
        if (statusField) {
          const firstOpt = getSingleSelectOptions(statusField)[0];
          if (firstOpt) fieldValues[String(statusField.id)] = firstOpt.id;
        }
      }
      await onCreateItem(val, fieldValues);
      setQuickAddValues((prev) => ({ ...prev, [groupKey]: '' }));
    } finally {
      setCreatingGroupKey(null);
    }
  };

  const handleSetFieldValue = async (item: PMItem, fieldId: number, value: string | number | null) => {
    const nextValues = { ...(item.field_values || {}) };
    if (value === null || value === '') {
      delete nextValues[String(fieldId)];
    } else {
      nextValues[String(fieldId)] = value;
    }
    setActiveCell(null);
    await onUpdateItem(item.id, { field_values: nextValues });
  };

  const handleToggleLabel = async (item: PMItem, label: PMLabel) => {
    const current = item.labels || [];
    const exists = current.some((l) => l.name.toLowerCase() === label.name.toLowerCase());
    const next = exists
      ? current.filter((l) => l.name.toLowerCase() !== label.name.toLowerCase())
      : [...current, label];
    await onUpdateItem(item.id, { labels: next });
  };

  const handleToggleAssignee = async (item: PMItem, person: string) => {
    const trimmed = person.trim();
    if (!trimmed) return;
    const current = item.assignees || [];
    const exists = current.includes(trimmed);
    const next = exists ? current.filter((a) => a !== trimmed) : [...current, trimmed];
    await onUpdateItem(item.id, { assignees: next });
  };

  const handleDropOnRow = async (targetItem: PMItem, targetGroupOptionId: string | null) => {
    if (!dragItemId || dragItemId === targetItem.id) {
      setDragItemId(null);
      setDragOverRowId(null);
      return;
    }
    const dragged = items.find((i) => i.id === dragItemId);
    if (!dragged) return;

    const targetIndex = items.findIndex((i) => i.id === targetItem.id);
    const prevItem = targetIndex > 0 ? items[targetIndex - 1] : null;
    const newPos = prevItem ? (prevItem.position + targetItem.position) / 2 : targetItem.position - 500;

    const patch: Partial<PMItem> = { position: newPos };
    if (groupField) {
      const nextFV = { ...(dragged.field_values || {}) };
      if (targetGroupOptionId) nextFV[String(groupField.id)] = targetGroupOptionId;
      else delete nextFV[String(groupField.id)];
      patch.field_values = nextFV;
    }

    setDragItemId(null);
    setDragOverRowId(null);
    await onUpdateItem(dragged.id, patch);
  };

  const allKnownAssignees = useMemo(() => {
    const set = new Set<string>(['Admin', 'Awan']);
    items.forEach((i) => (i.assignees || []).forEach((a) => set.add(a)));
    return Array.from(set);
  }, [items]);

  let globalRowIndex = 0;

  return (
    <div
      ref={tableContainerRef}
      className="flex-1 overflow-auto ghp-scroll ghp-surface relative"
      onClick={() => {
        setActiveCell(null);
        setRowMenu(null);
      }}
      onScroll={() => setRowMenu(null)}
    >
      <table className="w-full border-collapse text-left text-[13px] min-w-[780px]">
        <thead className="sticky top-0 z-20 ghp-subtle">
          <tr className="border-b ghp-border">
            <th className="w-11 px-2 py-2 text-center text-[11px] font-medium ghp-text-muted border-r ghp-border-muted select-none">
              #
            </th>
            <th className="min-w-[340px] px-3 py-2 text-xs font-semibold ghp-text-muted border-r ghp-border-muted">
              Title
            </th>
            {columns.map((col) => (
              <th
                key={col.key}
                className="min-w-[140px] max-w-[220px] px-3 py-2 text-xs font-semibold ghp-text-muted border-r ghp-border-muted whitespace-nowrap"
              >
                <div className="flex items-center gap-1.5">
                  <FieldHeaderIcon type={col.kind === 'field' ? col.field.field_type : col.kind} />
                  <span>{col.label}</span>
                </div>
              </th>
            ))}
            <th className="w-10 px-2 py-2 text-center">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenNewField();
                }}
                className="p-1 rounded ghp-btn-ghost inline-flex items-center justify-center"
                title="Add new field"
              >
                <Plus size={15} />
              </button>
            </th>
          </tr>
        </thead>

        <tbody>
          {groups.map((group) => {
            const isCollapsed = Boolean(collapsedGroups[group.key]);
            return (
              <React.Fragment key={group.key}>
                {/* Group Header */}
                {groupField && (
                  <tr className="border-b ghp-border ghp-subtle">
                    <td colSpan={columns.length + 3} className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCollapsedGroups((prev) => ({ ...prev, [group.key]: !prev[group.key] }))
                        }
                        className="flex items-center gap-2 text-xs font-semibold ghp-text"
                      >
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                        <ColorDot color={group.color} size={10} hollow />
                        <span>{group.label}</span>
                        <span className="px-1.5 py-0.5 rounded-full text-[11px] font-medium ghp-surface border ghp-border ghp-text-muted tabular-nums">
                          {group.items.length}
                        </span>
                      </button>
                    </td>
                  </tr>
                )}

                {/* Rows */}
                {!isCollapsed &&
                  group.items.map((item) => {
                    globalRowIndex++;
                    const checklist = getChecklistStats(item.body);
                    const isDragOver = dragOverRowId === item.id;

                    return (
                      <tr
                        key={item.id}
                        draggable
                        onDragStart={() => setDragItemId(item.id)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragOverRowId(item.id);
                        }}
                        onDragLeave={() => {
                          if (dragOverRowId === item.id) setDragOverRowId(null);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          handleDropOnRow(item, group.optionId);
                        }}
                        onDragEnd={() => {
                          setDragItemId(null);
                          setDragOverRowId(null);
                        }}
                        className="group border-b ghp-border-muted ghp-row-hover transition-colors"
                        style={{
                          boxShadow: isDragOver ? 'inset 0 2px 0 0 var(--ghp-accent)' : undefined,
                          opacity: dragItemId === item.id ? 0.45 : 1,
                        }}
                      >
                        {/* Row index + drag grip */}
                        <td className="px-2 py-1.5 text-center text-[11px] ghp-text-subtle border-r ghp-border-muted select-none tabular-nums">
                          <div className="flex items-center justify-center">
                            <span className="group-hover:hidden">{globalRowIndex}</span>
                            <GripVertical
                              size={13}
                              className="hidden group-hover:inline cursor-grab ghp-text-muted"
                            />
                          </div>
                        </td>

                        {/* Title cell */}
                        <td className="px-3 py-1.5 border-r ghp-border-muted relative">
                          <div className="flex items-center gap-2 min-w-0">
                            <button
                              type="button"
                              title={item.state === 'open' ? 'Mark closed' : 'Reopen item'}
                              onClick={(e) => {
                                e.stopPropagation();
                                onUpdateItem(item.id, {
                                  state: item.state === 'open' ? 'closed' : 'open',
                                });
                              }}
                              className="shrink-0 hover:scale-110 transition-transform"
                            >
                              <ItemStatusIcon type={item.item_type} state={item.state} size={15} />
                            </button>

                            {editingTitleId === item.id ? (
                              <input
                                type="text"
                                value={editingTitleVal}
                                onChange={(e) => setEditingTitleVal(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    if (editingTitleVal.trim() && editingTitleVal.trim() !== item.title) {
                                      onUpdateItem(item.id, { title: editingTitleVal.trim() });
                                    }
                                    setEditingTitleId(null);
                                  } else if (e.key === 'Escape') {
                                    setEditingTitleId(null);
                                  }
                                }}
                                onBlur={() => {
                                  if (editingTitleVal.trim() && editingTitleVal.trim() !== item.title) {
                                    onUpdateItem(item.id, { title: editingTitleVal.trim() });
                                  }
                                  setEditingTitleId(null);
                                }}
                                className="flex-1 px-1.5 py-0.5 text-[13px] rounded ghp-input"
                                autoFocus
                              />
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectItem(item);
                                }}
                                onDoubleClick={(e) => {
                                  e.stopPropagation();
                                  setEditingTitleId(item.id);
                                  setEditingTitleVal(item.title);
                                }}
                                className="text-left font-medium ghp-text hover:underline truncate flex-1"
                              >
                                {item.title}
                              </button>
                            )}

                            <span className="text-[11px] ghp-text-subtle shrink-0 tabular-nums">
                              #{item.item_number}
                            </span>

                            {checklist.total > 0 && (
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded ghp-subtle ghp-text-muted shrink-0 tabular-nums"
                                title="Checklist progress"
                              >
                                {checklist.checked}/{checklist.total}
                              </span>
                            )}

                            {(item.comment_count ?? 0) > 0 && (
                              <span className="inline-flex items-center gap-0.5 text-[11px] ghp-text-muted shrink-0">
                                <MessageSquare size={11} />
                                {item.comment_count}
                              </span>
                            )}

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelectItem(item);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-1 rounded ghp-btn-ghost transition-opacity shrink-0"
                              title="Open details"
                            >
                              <Maximize2 size={12} />
                            </button>
                          </div>
                        </td>

                        {/* Dynamic Columns */}
                        {columns.map((col) => {
                          const cellKey: CellEditorKey = `${item.id}:${col.key}`;
                          const isEditing = activeCell === cellKey;

                          if (col.kind === 'assignees') {
                            return (
                              <td
                                key={col.key}
                                className="px-3 py-1.5 border-r ghp-border-muted relative cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveCell(isEditing ? null : cellKey);
                                }}
                              >
                                <div className="min-h-[24px] flex items-center">
                                  {item.assignees && item.assignees.length > 0 ? (
                                    <div className="flex items-center gap-1.5">
                                      <AssigneeStack assignees={item.assignees} />
                                      <span className="text-xs ghp-text-muted truncate max-w-[90px]">
                                        {item.assignees.join(', ')}
                                      </span>
                                    </div>
                                  ) : (
                                    <span className="text-xs ghp-text-subtle opacity-0 group-hover:opacity-60">
                                      + Assign
                                    </span>
                                  )}
                                </div>

                                {isEditing && (
                                  <div
                                    className="absolute left-0 top-full mt-1 w-56 rounded-lg p-2 z-40 ghp-overlay"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="text-[11px] font-semibold ghp-text-muted px-1.5 pb-1.5">
                                      Assignees
                                    </div>
                                    <div className="space-y-0.5 max-h-40 overflow-y-auto mb-2">
                                      {allKnownAssignees.map((person) => {
                                        const selected = (item.assignees || []).includes(person);
                                        return (
                                          <button
                                            key={person}
                                            type="button"
                                            onClick={() => handleToggleAssignee(item, person)}
                                            className="w-full flex items-center justify-between px-2 py-1 rounded text-xs ghp-row-hover ghp-text"
                                          >
                                            <span>{person}</span>
                                            {selected && <Check size={13} style={{ color: 'var(--ghp-accent)' }} />}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <form
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        if (assigneeInput.trim()) {
                                          handleToggleAssignee(item, assigneeInput.trim());
                                          setAssigneeInput('');
                                        }
                                      }}
                                      className="flex gap-1 pt-1.5 border-t ghp-border-muted"
                                    >
                                      <input
                                        type="text"
                                        value={assigneeInput}
                                        onChange={(e) => setAssigneeInput(e.target.value)}
                                        placeholder="Add name..."
                                        className="flex-1 px-2 py-1 text-xs rounded ghp-input"
                                      />
                                      <button
                                        type="submit"
                                        className="px-2 py-1 text-xs rounded ghp-btn-primary"
                                      >
                                        Add
                                      </button>
                                    </form>
                                  </div>
                                )}
                              </td>
                            );
                          }

                          if (col.kind === 'labels') {
                            return (
                              <td
                                key={col.key}
                                className="px-3 py-1.5 border-r ghp-border-muted relative cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveCell(isEditing ? null : cellKey);
                                }}
                              >
                                <div className="flex flex-wrap items-center gap-1 min-h-[24px]">
                                  {(item.labels || []).map((lbl) => (
                                    <LabelPill key={lbl.name} label={lbl} compact />
                                  ))}
                                  {(!item.labels || item.labels.length === 0) && (
                                    <span className="text-xs ghp-text-subtle opacity-0 group-hover:opacity-60">
                                      + Label
                                    </span>
                                  )}
                                </div>

                                {isEditing && (
                                  <div
                                    className="absolute left-0 top-full mt-1 w-64 rounded-lg p-2 z-40 ghp-overlay"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    <div className="text-[11px] font-semibold ghp-text-muted px-1.5 pb-1.5">
                                      Apply labels
                                    </div>
                                    <div className="space-y-0.5 max-h-44 overflow-y-auto mb-2">
                                      {DEFAULT_LABELS.map((lbl) => {
                                        const selected = (item.labels || []).some(
                                          (l) => l.name.toLowerCase() === lbl.name.toLowerCase()
                                        );
                                        return (
                                          <button
                                            key={lbl.name}
                                            type="button"
                                            onClick={() => handleToggleLabel(item, lbl)}
                                            className="w-full flex items-center justify-between px-2 py-1 rounded text-xs ghp-row-hover ghp-text"
                                          >
                                            <span className="flex items-center gap-2">
                                              <span
                                                className="w-3 h-3 rounded-full shrink-0"
                                                style={{ backgroundColor: lbl.color }}
                                              />
                                              <span>{lbl.name}</span>
                                            </span>
                                            {selected && <Check size={13} style={{ color: 'var(--ghp-accent)' }} />}
                                          </button>
                                        );
                                      })}
                                    </div>
                                    <form
                                      onSubmit={(e) => {
                                        e.preventDefault();
                                        if (customLabelName.trim()) {
                                          handleToggleLabel(item, {
                                            name: customLabelName.trim(),
                                            color: customLabelColor,
                                          });
                                          setCustomLabelName('');
                                        }
                                      }}
                                      className="pt-2 border-t ghp-border-muted space-y-1.5"
                                    >
                                      <div className="flex items-center gap-1">
                                        {LABEL_COLOR_SWATCHES.slice(0, 8).map((c) => (
                                          <button
                                            key={c}
                                            type="button"
                                            onClick={() => setCustomLabelColor(c)}
                                            className="w-4 h-4 rounded-full"
                                            style={{
                                              backgroundColor: c,
                                              outline: customLabelColor === c ? '2px solid var(--ghp-fg)' : 'none',
                                              outlineOffset: '1px',
                                            }}
                                          />
                                        ))}
                                      </div>
                                      <div className="flex gap-1">
                                        <input
                                          type="text"
                                          value={customLabelName}
                                          onChange={(e) => setCustomLabelName(e.target.value)}
                                          placeholder="New label..."
                                          className="flex-1 px-2 py-1 text-xs rounded ghp-input"
                                        />
                                        <button type="submit" className="px-2 py-1 text-xs rounded ghp-btn-primary">
                                          Add
                                        </button>
                                      </div>
                                    </form>
                                  </div>
                                )}
                              </td>
                            );
                          }

                          // Custom or System Field Cell
                          const field = col.field;
                          const rawVal = item.field_values?.[String(field.id)];

                          if (field.field_type === 'single_select') {
                            const selectedOpt = getOptionById(field, rawVal);
                            const opts = getSingleSelectOptions(field);
                            return (
                              <td
                                key={col.key}
                                className="px-3 py-1.5 border-r ghp-border-muted relative cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveCell(isEditing ? null : cellKey);
                                }}
                              >
                                <div className="min-h-[24px] flex items-center">
                                  {selectedOpt ? (
                                    <OptionPill option={selectedOpt} compact />
                                  ) : (
                                    <span className="text-xs ghp-text-subtle opacity-0 group-hover:opacity-60">
                                      —
                                    </span>
                                  )}
                                </div>

                                {isEditing && (
                                  <div
                                    className="absolute left-0 top-full mt-1 w-52 rounded-lg py-1 z-40 ghp-overlay"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {opts.map((opt) => (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() => handleSetFieldValue(item, field.id, opt.id)}
                                        className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-row-hover ghp-text"
                                      >
                                        <span className="flex items-center gap-2">
                                          <ColorDot color={opt.color} size={8} />
                                          <span>{opt.name}</span>
                                        </span>
                                        {selectedOpt?.id === opt.id && (
                                          <Check size={13} style={{ color: 'var(--ghp-accent)' }} />
                                        )}
                                      </button>
                                    ))}
                                    {selectedOpt && (
                                      <>
                                        <div className="my-1 border-t ghp-border-muted" />
                                        <button
                                          type="button"
                                          onClick={() => handleSetFieldValue(item, field.id, null)}
                                          className="w-full text-left px-3 py-1.5 text-xs ghp-text-muted ghp-row-hover"
                                        >
                                          Clear {field.name}
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}
                              </td>
                            );
                          }

                          if (field.field_type === 'iteration') {
                            const selectedIter = getIterationById(field, rawVal);
                            const iters = getIterationOptions(field);
                            return (
                              <td
                                key={col.key}
                                className="px-3 py-1.5 border-r ghp-border-muted relative cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveCell(isEditing ? null : cellKey);
                                }}
                              >
                                <div className="min-h-[24px] flex items-center">
                                  {selectedIter ? (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border ghp-border ghp-subtle ghp-text">
                                      <Repeat size={10} className="ghp-text-muted" />
                                      {selectedIter.title}
                                    </span>
                                  ) : (
                                    <span className="text-xs ghp-text-subtle opacity-0 group-hover:opacity-60">
                                      —
                                    </span>
                                  )}
                                </div>

                                {isEditing && (
                                  <div
                                    className="absolute left-0 top-full mt-1 w-60 rounded-lg py-1 z-40 ghp-overlay"
                                    onClick={(e) => e.stopPropagation()}
                                  >
                                    {iters.map((it) => (
                                      <button
                                        key={it.id}
                                        type="button"
                                        onClick={() => handleSetFieldValue(item, field.id, it.id)}
                                        className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-row-hover ghp-text"
                                      >
                                        <div>
                                          <div className="font-medium">{it.title}</div>
                                          <div className="text-[10px] ghp-text-muted">
                                            {formatIterationRange(it)}
                                          </div>
                                        </div>
                                        {selectedIter?.id === it.id && (
                                          <Check size={13} style={{ color: 'var(--ghp-accent)' }} />
                                        )}
                                      </button>
                                    ))}
                                    {selectedIter && (
                                      <>
                                        <div className="my-1 border-t ghp-border-muted" />
                                        <button
                                          type="button"
                                          onClick={() => handleSetFieldValue(item, field.id, null)}
                                          className="w-full text-left px-3 py-1.5 text-xs ghp-text-muted ghp-row-hover"
                                        >
                                          Clear iteration
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}
                              </td>
                            );
                          }

                          if (field.field_type === 'date') {
                            return (
                              <td
                                key={col.key}
                                className="px-3 py-1.5 border-r ghp-border-muted relative cursor-pointer"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveCell(cellKey);
                                }}
                              >
                                {isEditing ? (
                                  <input
                                    type="date"
                                    defaultValue={rawVal ? String(rawVal) : ''}
                                    autoFocus
                                    onBlur={(e) => handleSetFieldValue(item, field.id, e.target.value || null)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        handleSetFieldValue(item, field.id, (e.target as HTMLInputElement).value || null);
                                      } else if (e.key === 'Escape') {
                                        setActiveCell(null);
                                      }
                                    }}
                                    className="w-full px-1.5 py-0.5 text-xs rounded ghp-input"
                                  />
                                ) : (
                                  <div className="min-h-[24px] flex items-center text-xs ghp-text-muted tabular-nums">
                                    {rawVal ? formatShortDate(rawVal) : ''}
                                  </div>
                                )}
                              </td>
                            );
                          }

                          // Text or Number
                          return (
                            <td
                              key={col.key}
                              className="px-3 py-1.5 border-r ghp-border-muted relative cursor-pointer"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveCell(cellKey);
                              }}
                            >
                              {isEditing ? (
                                <input
                                  type={field.field_type === 'number' ? 'number' : 'text'}
                                  defaultValue={rawVal !== undefined && rawVal !== null ? String(rawVal) : ''}
                                  autoFocus
                                  onBlur={(e) => {
                                    const v = e.target.value.trim();
                                    handleSetFieldValue(
                                      item,
                                      field.id,
                                      v === '' ? null : field.field_type === 'number' ? Number(v) : v
                                    );
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      const v = (e.target as HTMLInputElement).value.trim();
                                      handleSetFieldValue(
                                        item,
                                        field.id,
                                        v === '' ? null : field.field_type === 'number' ? Number(v) : v
                                      );
                                    } else if (e.key === 'Escape') {
                                      setActiveCell(null);
                                    }
                                  }}
                                  className="w-full px-1.5 py-0.5 text-xs rounded ghp-input"
                                />
                              ) : (
                                <div className="min-h-[24px] flex items-center text-xs ghp-text truncate">
                                  {rawVal !== undefined && rawVal !== null ? String(rawVal) : ''}
                                </div>
                              )}
                            </td>
                          );
                        })}

                        {/* Row Menu */}
                        <td className="px-2 py-1.5 text-center relative">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (rowMenu?.item.id === item.id) {
                                setRowMenu(null);
                                return;
                              }
                              const rect = e.currentTarget.getBoundingClientRect();
                              const menuH = 148;
                              const openUp = rect.bottom + menuH > window.innerHeight - 12;
                              setRowMenu({
                                item,
                                top: openUp ? rect.top - menuH - 4 : rect.bottom + 4,
                                left: Math.max(8, rect.right - 176),
                              });
                            }}
                            className="p-1 rounded ghp-btn-ghost opacity-50 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                            aria-label="Row options"
                          >
                            <MoreHorizontal size={14} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                {/* Per-group / bottom inline "+ Add item" row */}
                {!isCollapsed && (
                  <tr className="border-b ghp-border-muted">
                    <td className="px-2 py-2 text-center ghp-text-muted border-r ghp-border-muted">
                      <Plus size={14} className="inline" />
                    </td>
                    <td colSpan={columns.length + 2} className="px-3 py-1.5">
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleQuickAdd(group.key, group.optionId);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={quickAddValues[group.key] || ''}
                          onChange={(e) =>
                            setQuickAddValues((prev) => ({ ...prev, [group.key]: e.target.value }))
                          }
                          disabled={creatingGroupKey === group.key}
                          placeholder={
                            groupField
                              ? `Add item to ${group.label}...`
                              : 'Start typing to create a draft item... (Press Enter)'
                          }
                          className="w-full text-[13px] py-1 ghp-input-bare"
                        />
                        {(quickAddValues[group.key] || '').trim() && (
                          <button
                            type="submit"
                            disabled={creatingGroupKey === group.key}
                            className="px-2.5 py-1 rounded text-xs font-medium ghp-btn-primary shrink-0"
                          >
                            Add
                          </button>
                        )}
                      </form>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>

      {/* Fixed-position Row Action Menu (never clipped by table scroll) */}
      {rowMenu && (
        <>
          <div
            className="fixed inset-0 z-[105]"
            onClick={(e) => {
              e.stopPropagation();
              setRowMenu(null);
            }}
          />
          <div
            className="fixed w-44 rounded-lg py-1 z-[110] ghp-overlay text-left"
            style={{ top: rowMenu.top, left: rowMenu.left }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                const target = rowMenu.item;
                setRowMenu(null);
                onSelectItem(target);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
            >
              <Maximize2 size={13} /> Open details
            </button>
            <button
              type="button"
              onClick={() => {
                const target = rowMenu.item;
                setRowMenu(null);
                onUpdateItem(target.id, {
                  state: target.state === 'open' ? 'closed' : 'open',
                });
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
            >
              {rowMenu.item.state === 'open' ? (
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
                const target = rowMenu.item;
                setRowMenu(null);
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
                const target = rowMenu.item;
                setRowMenu(null);
                onDeleteItem(target.id);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-row-hover"
              style={{ color: 'var(--ghp-danger)' }}
            >
              <Trash2 size={13} /> Delete from project
            </button>
          </div>
        </>
      )}
    </div>
  );
}
