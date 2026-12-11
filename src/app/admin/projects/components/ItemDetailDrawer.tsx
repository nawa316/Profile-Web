'use client';

import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  CircleDot,
  Trash2,
  Pencil,
  Check,
  MessageSquare,
  Plus,
  Calendar,
  Tag,
  Users,
  SlidersHorizontal,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { projectApi } from '@/lib/api';
import type { PMComment, PMField, PMItem, PMItemType, PMLabel } from '@/lib/types';
import {
  DEFAULT_LABELS,
  LABEL_COLOR_SWATCHES,
  formatIterationRange,
  formatRelativeTime,
  getAvatarColor,
  getChecklistStats,
  getInitials,
  getIterationOptions,
  getSingleSelectOptions,
  toggleChecklistItem,
} from '../utils';
import { ItemStatusIcon, LabelPill } from './ItemStatusIcon';

interface ItemDetailDrawerProps {
  projectId: number;
  item: PMItem | null;
  fields: PMField[];
  allItems: PMItem[];
  onClose: () => void;
  onUpdateItem: (itemId: number, patch: Partial<PMItem>) => Promise<void>;
  onDeleteItem: (itemId: number) => Promise<void>;
  onCommentCountChange: (itemId: number, delta: number) => void;
}

export default function ItemDetailDrawer({
  projectId,
  item,
  fields,
  allItems,
  onClose,
  onUpdateItem,
  onDeleteItem,
  onCommentCountChange,
}: ItemDetailDrawerProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState('');

  const [editingBody, setEditingBody] = useState(false);
  const [bodyDraft, setBodyDraft] = useState('');
  const [bodyTab, setBodyTab] = useState<'write' | 'preview'>('write');

  const [comments, setComments] = useState<PMComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingCommentBody, setEditingCommentBody] = useState('');

  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLOR_SWATCHES[0]);
  const [assigneeInput, setAssigneeInput] = useState('');
  const [showAssigneePicker, setShowAssigneePicker] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deletingItem, setDeletingItem] = useState(false);

  useEffect(() => {
    if (!item) return;
    setTitleDraft(item.title);
    setBodyDraft(item.body || '');
    setEditingTitle(false);
    setEditingBody(false);
    setShowLabelPicker(false);
    setShowAssigneePicker(false);
    setConfirmingDelete(false);
    setDeletingItem(false);

    let cancelled = false;
    setLoadingComments(true);
    projectApi
      .getComments(projectId, item.id)
      .then((res) => {
        if (!cancelled) setComments(res);
      })
      .catch(console.error)
      .finally(() => {
        if (!cancelled) setLoadingComments(false);
      });

    return () => {
      cancelled = true;
    };
  }, [item?.id, projectId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!item) return null;

  const checklist = getChecklistStats(item.body);

  const handleSaveTitle = async () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== item.title) {
      await onUpdateItem(item.id, { title: trimmed });
    }
    setEditingTitle(false);
  };

  const handleSaveBody = async () => {
    await onUpdateItem(item.id, { body: bodyDraft });
    setEditingBody(false);
  };

  const handleToggleCheckboxInPreview = async (checkboxIdx: number) => {
    const nextBody = toggleChecklistItem(item.body || '', checkboxIdx);
    setBodyDraft(nextBody);
    await onUpdateItem(item.id, { body: nextBody });
  };

  const handleSetField = async (fieldId: number, value: string | number | null) => {
    const nextFV = { ...(item.field_values || {}) };
    if (value === null || value === '') delete nextFV[String(fieldId)];
    else nextFV[String(fieldId)] = value;
    await onUpdateItem(item.id, { field_values: nextFV });
  };

  const handleToggleLabel = async (lbl: PMLabel) => {
    const current = item.labels || [];
    const exists = current.some((l) => l.name.toLowerCase() === lbl.name.toLowerCase());
    const next = exists
      ? current.filter((l) => l.name.toLowerCase() !== lbl.name.toLowerCase())
      : [...current, lbl];
    await onUpdateItem(item.id, { labels: next });
  };

  const handleToggleAssignee = async (person: string) => {
    const trimmed = person.trim();
    if (!trimmed) return;
    const current = item.assignees || [];
    const exists = current.includes(trimmed);
    const next = exists ? current.filter((a) => a !== trimmed) : [...current, trimmed];
    await onUpdateItem(item.id, { assignees: next });
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setPostingComment(true);
    try {
      const created = await projectApi.createComment(projectId, item.id, newComment.trim(), 'Admin');
      setComments((prev) => [...prev, created]);
      setNewComment('');
      onCommentCountChange(item.id, 1);
    } finally {
      setPostingComment(false);
    }
  };

  const handleUpdateComment = async (commentId: number) => {
    if (!editingCommentBody.trim()) return;
    const updated = await projectApi.updateComment(projectId, item.id, commentId, editingCommentBody.trim());
    setComments((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
    setEditingCommentId(null);
  };

  const handleDeleteComment = async (commentId: number) => {
    await projectApi.deleteComment(projectId, item.id, commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    onCommentCountChange(item.id, -1);
  };

  const knownAssignees = Array.from(
    new Set(['Admin', 'Awan', ...allItems.flatMap((i) => i.assignees || [])])
  );

  // Track rendered checkbox index for interactive markdown preview
  let renderedCheckboxIdx = 0;

  return (
    <div
      className="fixed inset-0 z-[95] flex justify-end bg-black/45"
      onClick={onClose}
    >
      <div
        className="ghp-overlay w-full max-w-4xl h-full flex flex-col border-l"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Drawer Bar */}
        <div className="px-6 py-4 border-b ghp-border ghp-subtle shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {/* State Pill */}
                <button
                  type="button"
                  onClick={() =>
                    onUpdateItem(item.id, {
                      state: item.state === 'open' ? 'closed' : 'open',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
                  style={{
                    backgroundColor:
                      item.state === 'open' ? 'var(--ghp-open)' : 'var(--ghp-done)',
                  }}
                >
                  {item.state === 'open' ? <CircleDot size={13} /> : <CheckCircle2 size={13} />}
                  <span className="capitalize">{item.state}</span>
                </button>

                {/* Type switcher */}
                <select
                  value={item.item_type}
                  onChange={(e) =>
                    onUpdateItem(item.id, { item_type: e.target.value as PMItemType })
                  }
                  className="px-2 py-0.5 rounded-full text-xs ghp-btn cursor-pointer"
                >
                  <option value="draft">Draft</option>
                  <option value="issue">Issue</option>
                  <option value="pr">Pull Request</option>
                </select>

                <span className="text-xs ghp-text-muted tabular-nums">
                  #{item.item_number} · Created {formatRelativeTime(item.created_at)}
                </span>
              </div>

              {editingTitle ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveTitle();
                      if (e.key === 'Escape') {
                        setTitleDraft(item.title);
                        setEditingTitle(false);
                      }
                    }}
                    className="flex-1 px-2.5 py-1 text-lg font-semibold rounded-md ghp-input"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveTitle}
                    className="px-3 py-1.5 rounded-md text-xs font-medium ghp-btn-primary"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTitleDraft(item.title);
                      setEditingTitle(false);
                    }}
                    className="px-2.5 py-1.5 rounded-md text-xs ghp-btn"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 group">
                  <h2 className="text-xl font-semibold ghp-text leading-snug break-words">
                    {item.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setTitleDraft(item.title);
                      setEditingTitle(true);
                    }}
                    className="p-1 rounded ghp-btn-ghost opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Edit title"
                  >
                    <Pencil size={14} />
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-md ghp-btn-ghost shrink-0"
              aria-label="Close drawer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Two-column Body */}
        <div className="flex-1 overflow-y-auto ghp-scroll ghp-surface">
          <div className="flex flex-col lg:flex-row min-h-full">
            {/* Left Main Content: Description + Comments */}
            <div className="flex-1 p-6 space-y-6 lg:border-r ghp-border-muted">
              {/* Checklist Progress Bar */}
              {checklist.total > 0 && (
                <div className="flex items-center gap-3 text-xs ghp-text-muted">
                  <span className="font-medium tabular-nums">
                    Tasks: {checklist.checked} of {checklist.total} completed
                  </span>
                  <div
                    className="flex-1 max-w-[180px] h-2 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--ghp-border-muted)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(checklist.checked / checklist.total) * 100}%`,
                        backgroundColor: 'var(--ghp-done)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Description Card */}
              <div className="rounded-lg border ghp-border overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 border-b ghp-border ghp-subtle">
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="w-5 h-5 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                      style={{ backgroundColor: getAvatarColor('Admin') }}
                    >
                      AD
                    </span>
                    <span className="font-semibold ghp-text">Description</span>
                  </div>
                  {!editingBody && (
                    <button
                      type="button"
                      onClick={() => {
                        setBodyDraft(item.body || '');
                        setBodyTab('write');
                        setEditingBody(true);
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs ghp-btn-ghost"
                    >
                      <Pencil size={12} /> Edit
                    </button>
                  )}
                </div>

                {editingBody ? (
                  <div className="p-3 space-y-3 ghp-surface">
                    <div className="flex items-center gap-1 border-b ghp-border-muted pb-2">
                      <button
                        type="button"
                        onClick={() => setBodyTab('write')}
                        className="px-3 py-1 rounded-md text-xs font-medium"
                        style={{
                          backgroundColor: bodyTab === 'write' ? 'var(--ghp-selected)' : 'transparent',
                          color: bodyTab === 'write' ? 'var(--ghp-accent)' : 'var(--ghp-fg-muted)',
                        }}
                      >
                        Write
                      </button>
                      <button
                        type="button"
                        onClick={() => setBodyTab('preview')}
                        className="px-3 py-1 rounded-md text-xs font-medium"
                        style={{
                          backgroundColor: bodyTab === 'preview' ? 'var(--ghp-selected)' : 'transparent',
                          color: bodyTab === 'preview' ? 'var(--ghp-accent)' : 'var(--ghp-fg-muted)',
                        }}
                      >
                        Preview
                      </button>
                    </div>

                    {bodyTab === 'write' ? (
                      <textarea
                        value={bodyDraft}
                        onChange={(e) => setBodyDraft(e.target.value)}
                        rows={8}
                        placeholder="Add a description using Markdown... Tip: use `- [ ] Task` for interactive checklists!"
                        className="w-full p-2.5 text-sm rounded-md ghp-input font-mono"
                        autoFocus
                      />
                    ) : (
                      <div className="min-h-[160px] p-2 ghp-markdown text-sm ghp-text">
                        {bodyDraft ? (
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{bodyDraft}</ReactMarkdown>
                        ) : (
                          <p className="ghp-text-muted italic">Nothing to preview.</p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingBody(false)}
                        className="px-3 py-1.5 rounded-md text-xs font-medium ghp-btn"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveBody}
                        className="px-3 py-1.5 rounded-md text-xs font-medium ghp-btn-primary"
                      >
                        Update description
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 ghp-surface text-sm">
                    {item.body ? (
                      <div className="ghp-markdown ghp-text">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            input: ({ type, checked, ...props }) => {
                              if (type === 'checkbox') {
                                const myIndex = renderedCheckboxIdx++;
                                return (
                                  <input
                                    type="checkbox"
                                    checked={Boolean(checked)}
                                    onChange={() => handleToggleCheckboxInPreview(myIndex)}
                                    className="cursor-pointer"
                                  />
                                );
                              }
                              return <input type={type} {...props} />;
                            },
                          }}
                        >
                          {item.body}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setBodyDraft('');
                          setEditingBody(true);
                        }}
                        className="text-xs ghp-text-muted italic hover:underline"
                      >
                        No description provided. Click to add one...
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Comments Timeline */}
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold ghp-text-muted">
                  <MessageSquare size={14} />
                  <span>Comments ({comments.length})</span>
                </div>

                {loadingComments ? (
                  <div className="text-xs ghp-text-muted">Loading comments...</div>
                ) : (
                  <div className="space-y-3">
                    {comments.map((comment) => (
                      <div key={comment.id} className="rounded-lg border ghp-border overflow-hidden">
                        <div className="flex items-center justify-between px-3.5 py-2 border-b ghp-border ghp-subtle text-xs">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-5 h-5 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                              style={{ backgroundColor: getAvatarColor(comment.author) }}
                            >
                              {getInitials(comment.author)}
                            </span>
                            <span className="font-semibold ghp-text">{comment.author}</span>
                            <span className="ghp-text-muted">
                              commented {formatRelativeTime(comment.created_at)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCommentId(comment.id);
                                setEditingCommentBody(comment.body);
                              }}
                              className="p-1 rounded ghp-btn-ghost"
                              title="Edit comment"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(comment.id)}
                              className="p-1 rounded ghp-btn-ghost"
                              title="Delete comment"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>

                        <div className="p-3.5 ghp-surface text-sm">
                          {editingCommentId === comment.id ? (
                            <div className="space-y-2">
                              <textarea
                                value={editingCommentBody}
                                onChange={(e) => setEditingCommentBody(e.target.value)}
                                rows={3}
                                className="w-full p-2 text-xs rounded-md ghp-input"
                                autoFocus
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingCommentId(null)}
                                  className="px-2.5 py-1 rounded text-xs ghp-btn"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateComment(comment.id)}
                                  className="px-2.5 py-1 rounded text-xs ghp-btn-primary"
                                >
                                  Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="ghp-markdown ghp-text">
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {comment.body}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Comment Box */}
                <form
                  onSubmit={handleAddComment}
                  className="rounded-lg border ghp-border overflow-hidden ghp-surface"
                >
                  <div className="px-3.5 py-2 border-b ghp-border ghp-subtle text-xs font-semibold ghp-text">
                    Add a comment
                  </div>
                  <div className="p-3 space-y-2.5">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                      placeholder="Leave a comment (Markdown supported)..."
                      className="w-full p-2.5 text-sm rounded-md ghp-input"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateItem(item.id, {
                            state: item.state === 'open' ? 'closed' : 'open',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ghp-btn"
                      >
                        <ItemStatusIcon
                          type={item.item_type}
                          state={item.state === 'open' ? 'closed' : 'open'}
                          size={14}
                        />
                        <span>{item.state === 'open' ? 'Close item' : 'Reopen item'}</span>
                      </button>
                      <button
                        type="submit"
                        disabled={postingComment || !newComment.trim()}
                        className="px-3.5 py-1.5 rounded-md text-xs font-medium ghp-btn-primary disabled:opacity-50"
                      >
                        {postingComment ? 'Posting...' : 'Comment'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* Right Sidebar Metadata (Exact GitHub Issue Sidebar) */}
            <div className="w-full lg:w-[270px] shrink-0 p-5 space-y-5 ghp-subtle border-t lg:border-t-0 ghp-border-muted">
              {/* Assignees */}
              <div className="space-y-2 pb-4 border-b ghp-border-muted relative">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold ghp-text-muted flex items-center gap-1.5">
                    <Users size={13} /> Assignees
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAssigneePicker(!showAssigneePicker)}
                    className="p-1 rounded ghp-btn-ghost"
                  >
                    <Plus size={13} />
                  </button>
                </div>

                {item.assignees && item.assignees.length > 0 ? (
                  <div className="space-y-1.5">
                    {item.assignees.map((person) => (
                      <div key={person} className="flex items-center justify-between text-xs ghp-text">
                        <span className="flex items-center gap-2">
                          <span
                            className="w-5 h-5 rounded-full text-[9px] font-bold text-white flex items-center justify-center"
                            style={{ backgroundColor: getAvatarColor(person) }}
                          >
                            {getInitials(person)}
                          </span>
                          <span className="font-medium">{person}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleAssignee(person)}
                          className="ghp-text-muted hover:ghp-text"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs ghp-text-muted">No one assigned</p>
                )}

                {showAssigneePicker && (
                  <div className="mt-2 rounded-lg p-2 ghp-overlay space-y-1.5">
                    {knownAssignees.map((person) => {
                      const active = (item.assignees || []).includes(person);
                      return (
                        <button
                          key={person}
                          type="button"
                          onClick={() => handleToggleAssignee(person)}
                          className="w-full flex items-center justify-between px-2 py-1 rounded text-xs ghp-row-hover ghp-text"
                        >
                          <span>{person}</span>
                          {active && <Check size={12} style={{ color: 'var(--ghp-accent)' }} />}
                        </button>
                      );
                    })}
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (assigneeInput.trim()) {
                          handleToggleAssignee(assigneeInput.trim());
                          setAssigneeInput('');
                        }
                      }}
                      className="flex gap-1 pt-1.5 border-t ghp-border-muted"
                    >
                      <input
                        type="text"
                        value={assigneeInput}
                        onChange={(e) => setAssigneeInput(e.target.value)}
                        placeholder="Add person..."
                        className="flex-1 px-2 py-1 text-xs rounded ghp-input"
                      />
                      <button type="submit" className="px-2 py-1 text-xs rounded ghp-btn-primary">
                        Add
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Labels */}
              <div className="space-y-2 pb-4 border-b ghp-border-muted">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold ghp-text-muted flex items-center gap-1.5">
                    <Tag size={13} /> Labels
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowLabelPicker(!showLabelPicker)}
                    className="p-1 rounded ghp-btn-ghost"
                  >
                    <Plus size={13} />
                  </button>
                </div>

                {item.labels && item.labels.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {item.labels.map((lbl) => (
                      <LabelPill
                        key={lbl.name}
                        label={lbl}
                        onRemove={() => handleToggleLabel(lbl)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs ghp-text-muted">None yet</p>
                )}

                {showLabelPicker && (
                  <div className="mt-2 rounded-lg p-2 ghp-overlay space-y-1.5">
                    <div className="max-h-36 overflow-y-auto space-y-0.5">
                      {DEFAULT_LABELS.map((lbl) => {
                        const active = (item.labels || []).some(
                          (l) => l.name.toLowerCase() === lbl.name.toLowerCase()
                        );
                        return (
                          <button
                            key={lbl.name}
                            type="button"
                            onClick={() => handleToggleLabel(lbl)}
                            className="w-full flex items-center justify-between px-2 py-1 rounded text-xs ghp-row-hover ghp-text"
                          >
                            <span className="flex items-center gap-2">
                              <span
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: lbl.color }}
                              />
                              <span>{lbl.name}</span>
                            </span>
                            {active && <Check size={12} style={{ color: 'var(--ghp-accent)' }} />}
                          </button>
                        );
                      })}
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (newLabelName.trim()) {
                          handleToggleLabel({
                            name: newLabelName.trim(),
                            color: newLabelColor,
                          });
                          setNewLabelName('');
                        }
                      }}
                      className="pt-2 border-t ghp-border-muted space-y-1.5"
                    >
                      <div className="flex gap-1">
                        {LABEL_COLOR_SWATCHES.slice(0, 7).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setNewLabelColor(c)}
                            className="w-4 h-4 rounded-full"
                            style={{
                              backgroundColor: c,
                              outline: newLabelColor === c ? '2px solid var(--ghp-fg)' : 'none',
                              outlineOffset: '1px',
                            }}
                          />
                        ))}
                      </div>
                      <div className="flex gap-1">
                        <input
                          type="text"
                          value={newLabelName}
                          onChange={(e) => setNewLabelName(e.target.value)}
                          placeholder="Custom label..."
                          className="flex-1 px-2 py-1 text-xs rounded ghp-input"
                        />
                        <button type="submit" className="px-2 py-1 text-xs rounded ghp-btn-primary">
                          Add
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>

              {/* Project Fields */}
              <div className="space-y-3.5 pb-4 border-b ghp-border-muted">
                <div className="text-xs font-semibold ghp-text-muted flex items-center gap-1.5">
                  <SlidersHorizontal size={13} /> Project fields
                </div>

                {fields.map((field) => {
                  const val = item.field_values?.[String(field.id)];
                  return (
                    <div key={field.id} className="space-y-1">
                      <label className="block text-[11px] font-medium ghp-text-muted">
                        {field.name}
                      </label>

                      {field.field_type === 'single_select' && (
                        <div className="relative">
                          <select
                            value={val ? String(val) : ''}
                            onChange={(e) => handleSetField(field.id, e.target.value || null)}
                            className="w-full px-2.5 py-1.5 text-xs rounded-md ghp-input cursor-pointer"
                          >
                            <option value="">No {field.name}</option>
                            {getSingleSelectOptions(field).map((opt) => (
                              <option key={opt.id} value={opt.id}>
                                {opt.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {field.field_type === 'iteration' && (
                        <select
                          value={val ? String(val) : ''}
                          onChange={(e) => handleSetField(field.id, e.target.value || null)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-md ghp-input cursor-pointer"
                        >
                          <option value="">No {field.name}</option>
                          {getIterationOptions(field).map((it) => (
                            <option key={it.id} value={it.id}>
                              {it.title} ({formatIterationRange(it)})
                            </option>
                          ))}
                        </select>
                      )}

                      {field.field_type === 'date' && (
                        <div className="relative flex items-center gap-1">
                          <Calendar size={12} className="ghp-text-muted shrink-0" />
                          <input
                            type="date"
                            value={val ? String(val) : ''}
                            onChange={(e) => handleSetField(field.id, e.target.value || null)}
                            className="flex-1 px-2 py-1 text-xs rounded-md ghp-input"
                          />
                        </div>
                      )}

                      {(field.field_type === 'text' || field.field_type === 'number') && (
                        <input
                          type={field.field_type === 'number' ? 'number' : 'text'}
                          defaultValue={val !== undefined && val !== null ? String(val) : ''}
                          key={`${item.id}-${field.id}-${val ?? ''}`}
                          onBlur={(e) => {
                            const v = e.target.value.trim();
                            handleSetField(
                              field.id,
                              v === '' ? null : field.field_type === 'number' ? Number(v) : v
                            );
                          }}
                          placeholder={`Set ${field.name.toLowerCase()}...`}
                          className="w-full px-2.5 py-1.5 text-xs rounded-md ghp-input"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Danger Actions */}
              <div className="pt-1">
                {confirmingDelete ? (
                  <div className="space-y-2 p-2.5 rounded-md border" style={{ borderColor: 'var(--ghp-danger)', backgroundColor: 'var(--ghp-danger-subtle)' }}>
                    <p className="text-xs font-medium" style={{ color: 'var(--ghp-danger)' }}>
                      Delete this item permanently?
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingItem}
                        onClick={async () => {
                          setDeletingItem(true);
                          try {
                            await onDeleteItem(item.id);
                            onClose();
                          } finally {
                            setDeletingItem(false);
                          }
                        }}
                        className="flex-1 px-2.5 py-1.5 rounded text-xs font-medium text-white disabled:opacity-50"
                        style={{ backgroundColor: 'var(--ghp-danger)' }}
                      >
                        {deletingItem ? 'Deleting...' : 'Confirm delete'}
                      </button>
                      <button
                        type="button"
                        disabled={deletingItem}
                        onClick={() => setConfirmingDelete(false)}
                        className="px-2.5 py-1.5 rounded text-xs font-medium ghp-btn"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors"
                    style={{
                      color: 'var(--ghp-danger)',
                      borderColor: 'var(--ghp-danger)',
                      backgroundColor: 'var(--ghp-danger-subtle)',
                    }}
                  >
                    <Trash2 size={13} />
                    Delete from project
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
