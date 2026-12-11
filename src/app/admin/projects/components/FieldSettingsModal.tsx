'use client';

import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Settings,
  Sliders,
  ListChecks,
  Calendar,
  Hash,
  Type,
  Repeat,
  Archive,
  RotateCcw,
} from 'lucide-react';
import type {
  PMColor,
  PMField,
  PMFieldOption,
  PMFieldType,
  PMIterationOption,
  PMProject,
} from '@/lib/types';
import { PM_COLORS, getIterationOptions, getOptionColorStyles, getSingleSelectOptions } from '../utils';

interface FieldSettingsModalProps {
  isOpen: boolean;
  initialTab?: 'fields' | 'new-field' | 'project';
  initialFieldId?: number | null;
  project: PMProject;
  fields: PMField[];
  onClose: () => void;
  onUpdateProject: (patch: Partial<PMProject>) => Promise<void>;
  onDeleteProject: () => Promise<void>;
  onCreateField: (
    name: string,
    fieldType: PMFieldType,
    options?: (PMFieldOption | PMIterationOption)[]
  ) => Promise<PMField>;
  onUpdateField: (
    fieldId: number,
    patch: { name?: string; options?: (PMFieldOption | PMIterationOption)[] }
  ) => Promise<void>;
  onDeleteField: (fieldId: number) => Promise<void>;
}

const FIELD_TYPE_META: Array<{
  type: PMFieldType;
  label: string;
  desc: string;
  icon: React.ComponentType<{ size?: number }>;
}> = [
  { type: 'single_select', label: 'Single select', desc: 'Choose one colored option (e.g. Status, Priority)', icon: ListChecks },
  { type: 'text', label: 'Text', desc: 'Short notes, URLs, or text values', icon: Type },
  { type: 'number', label: 'Number', desc: 'Story points, estimates, or budgets', icon: Hash },
  { type: 'date', label: 'Date', desc: 'Deadlines, start dates, target dates', icon: Calendar },
  { type: 'iteration', label: 'Iteration', desc: 'Timeboxed sprints with start date & duration', icon: Repeat },
];

export default function FieldSettingsModal({
  isOpen,
  initialTab = 'fields',
  initialFieldId = null,
  project,
  fields,
  onClose,
  onUpdateProject,
  onDeleteProject,
  onCreateField,
  onUpdateField,
  onDeleteField,
}: FieldSettingsModalProps) {
  const [section, setSection] = useState<'project' | 'new-field' | number>(
    initialTab === 'project'
      ? 'project'
      : initialTab === 'new-field'
      ? 'new-field'
      : initialFieldId ?? fields[0]?.id ?? 'project'
  );

  // Project settings form
  const [projTitle, setProjTitle] = useState(project.title);
  const [projDesc, setProjDesc] = useState(project.description || '');
  const [savingProj, setSavingProj] = useState(false);

  // New field form
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<PMFieldType>('single_select');
  const [newOptions, setNewOptions] = useState<PMFieldOption[]>([
    { id: `opt_${Date.now()}_1`, name: 'Option 1', color: 'BLUE', description: '' },
    { id: `opt_${Date.now()}_2`, name: 'Option 2', color: 'GREEN', description: '' },
  ]);
  const [creatingField, setCreatingField] = useState(false);

  // Add option inside existing field
  const [addOptName, setAddOptName] = useState('');
  const [addOptColor, setAddOptColor] = useState<PMColor>('BLUE');
  const [addOptDesc, setAddOptDesc] = useState('');

  // Add iteration inside existing iteration field
  const [addIterTitle, setAddIterTitle] = useState('');
  const [addIterStart, setAddIterStart] = useState(new Date().toISOString().split('T')[0]);
  const [addIterDuration, setAddIterDuration] = useState(14);

  const [editingFieldName, setEditingFieldName] = useState<string>('');
  const [savingField, setSavingField] = useState(false);
  const [confirmDeleteFieldId, setConfirmDeleteFieldId] = useState<number | null>(null);

  if (!isOpen) return null;

  const selectedField = typeof section === 'number' ? fields.find((f) => f.id === section) : null;

  const selectFieldTab = (field: PMField) => {
    setSection(field.id);
    setEditingFieldName(field.name);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    setSavingProj(true);
    try {
      await onUpdateProject({ title: projTitle.trim(), description: projDesc });
    } finally {
      setSavingProj(false);
    }
  };

  const handleCreateNewField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldName.trim()) return;
    setCreatingField(true);
    try {
      const opts =
        newFieldType === 'single_select'
          ? newOptions.filter((o) => o.name.trim())
          : undefined;
      const created = await onCreateField(newFieldName.trim(), newFieldType, opts);
      setNewFieldName('');
      setSection(created.id);
      setEditingFieldName(created.name);
    } finally {
      setCreatingField(false);
    }
  };

  const handleAddOptionToField = async (field: PMField) => {
    if (!addOptName.trim()) return;
    const current = getSingleSelectOptions(field);
    const next: PMFieldOption[] = [
      ...current,
      {
        id: `opt_${Date.now()}`,
        name: addOptName.trim(),
        color: addOptColor,
        description: addOptDesc.trim(),
      },
    ];
    setSavingField(true);
    try {
      await onUpdateField(field.id, { options: next });
      setAddOptName('');
      setAddOptDesc('');
    } finally {
      setSavingField(false);
    }
  };

  const handleUpdateOption = async (
    field: PMField,
    optId: string,
    patch: Partial<PMFieldOption>
  ) => {
    const current = getSingleSelectOptions(field);
    const next = current.map((o) => (o.id === optId ? { ...o, ...patch } : o));
    await onUpdateField(field.id, { options: next });
  };

  const handleDeleteOption = async (field: PMField, optId: string) => {
    const current = getSingleSelectOptions(field);
    if (current.length <= 1) return;
    const next = current.filter((o) => o.id !== optId);
    await onUpdateField(field.id, { options: next });
  };

  const handleAddIteration = async (field: PMField) => {
    if (!addIterTitle.trim() || !addIterStart) return;
    const current = getIterationOptions(field);
    const next: PMIterationOption[] = [
      ...current,
      {
        id: `iter_${Date.now()}`,
        title: addIterTitle.trim(),
        start_date: addIterStart,
        duration: Math.max(1, Number(addIterDuration) || 14),
      },
    ];
    setSavingField(true);
    try {
      await onUpdateField(field.id, { options: next });
      setAddIterTitle('');
    } finally {
      setSavingField(false);
    }
  };

  const handleDeleteIteration = async (field: PMField, iterId: string) => {
    const current = getIterationOptions(field);
    const next = current.filter((i) => i.id !== iterId);
    await onUpdateField(field.id, { options: next });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="ghp-overlay w-full max-w-4xl rounded-xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b ghp-border ghp-subtle">
          <div className="flex items-center gap-2">
            <Settings size={16} className="ghp-text-muted" />
            <h2 className="text-base font-semibold ghp-text">Project settings & custom fields</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-md ghp-btn-ghost">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Sidebar */}
          <div className="w-full md:w-60 border-b md:border-b-0 md:border-r ghp-border ghp-subtle p-3 overflow-y-auto ghp-scroll shrink-0">
            <button
              type="button"
              onClick={() => setSection('project')}
              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-md text-sm text-left mb-2"
              style={{
                backgroundColor: section === 'project' ? 'var(--ghp-selected)' : 'transparent',
                color: section === 'project' ? 'var(--ghp-accent)' : 'var(--ghp-fg)',
                fontWeight: section === 'project' ? 600 : 400,
              }}
            >
              <Sliders size={15} />
              <span>Project settings</span>
            </button>

            <div className="flex items-center justify-between px-2.5 pt-3 pb-1.5 border-t ghp-border-muted">
              <span className="text-[11px] font-semibold uppercase tracking-wider ghp-text-muted">
                Custom fields
              </span>
              <button
                type="button"
                onClick={() => setSection('new-field')}
                className="p-1 rounded ghp-btn-ghost"
                title="New field"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="space-y-0.5">
              {fields.map((field) => {
                const active = section === field.id;
                const Icon = FIELD_TYPE_META.find((m) => m.type === field.field_type)?.icon || ListChecks;
                return (
                  <button
                    key={field.id}
                    type="button"
                    onClick={() => selectFieldTab(field)}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-sm text-left"
                    style={{
                      backgroundColor: active ? 'var(--ghp-selected)' : 'transparent',
                      color: active ? 'var(--ghp-accent)' : 'var(--ghp-fg)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Icon size={14} />
                    <span className="truncate flex-1">{field.name}</span>
                    {field.is_system && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded border ghp-border ghp-text-muted">
                        System
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSection('new-field')}
                className="w-full flex items-center gap-2 px-2.5 py-2 mt-2 rounded-md text-xs font-medium ghp-btn justify-center"
              >
                <Plus size={14} />
                <span>New field</span>
              </button>
            </div>
          </div>

          {/* Content Pane */}
          <div className="flex-1 overflow-y-auto ghp-scroll p-6 ghp-surface">
            {section === 'project' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveProject} className="space-y-4">
                  <h3 className="text-base font-semibold ghp-text border-b ghp-border pb-2">
                    General settings
                  </h3>
                  <div>
                    <label className="block text-xs font-semibold ghp-text mb-1.5">Project name</label>
                    <input
                      type="text"
                      value={projTitle}
                      onChange={(e) => setProjTitle(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm rounded-md ghp-input"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold ghp-text mb-1.5">Short description</label>
                    <textarea
                      value={projDesc}
                      onChange={(e) => setProjDesc(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-1.5 text-sm rounded-md ghp-input resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingProj}
                    className="px-4 py-1.5 rounded-md text-sm font-medium ghp-btn-primary"
                  >
                    {savingProj ? 'Saving...' : 'Save changes'}
                  </button>
                </form>

                {/* Danger Zone */}
                <div className="pt-4">
                  <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--ghp-danger)' }}>
                    Danger zone
                  </h3>
                  <div className="rounded-lg border divide-y ghp-border" style={{ borderColor: 'var(--ghp-danger)' }}>
                    <div className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium ghp-text">
                          {project.status === 'open' ? 'Close project' : 'Reopen project'}
                        </div>
                        <div className="text-xs ghp-text-muted">
                          {project.status === 'open'
                            ? 'Mark this project as closed and archive it from the Open tab.'
                            : 'Reopen this project to move it back to the Open tab.'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject({
                            status: project.status === 'open' ? 'closed' : 'open',
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ghp-btn shrink-0"
                      >
                        {project.status === 'open' ? <Archive size={14} /> : <RotateCcw size={14} />}
                        <span>{project.status === 'open' ? 'Close project' : 'Reopen project'}</span>
                      </button>
                    </div>
                    <div className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-medium ghp-text">Delete project</div>
                        <div className="text-xs ghp-text-muted">
                          Permanently delete this project, all views, custom fields, and tasks.
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={onDeleteProject}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium shrink-0 border"
                        style={{
                          backgroundColor: 'var(--ghp-danger-subtle)',
                          borderColor: 'var(--ghp-danger)',
                          color: 'var(--ghp-danger)',
                        }}
                      >
                        <Trash2 size={14} />
                        <span>Delete project</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {section === 'new-field' && (
              <form onSubmit={handleCreateNewField} className="space-y-4">
                <h3 className="text-base font-semibold ghp-text border-b ghp-border pb-2">
                  Create new custom field
                </h3>

                <div>
                  <label className="block text-xs font-semibold ghp-text mb-1.5">Field name</label>
                  <input
                    type="text"
                    value={newFieldName}
                    onChange={(e) => setNewFieldName(e.target.value)}
                    placeholder="e.g. Estimate, Component, Quarter, Severity..."
                    className="w-full px-3 py-1.5 text-sm rounded-md ghp-input"
                    autoFocus
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold ghp-text mb-1.5">Field type</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {FIELD_TYPE_META.map((meta) => {
                      const Icon = meta.icon;
                      const active = newFieldType === meta.type;
                      return (
                        <button
                          key={meta.type}
                          type="button"
                          onClick={() => setNewFieldType(meta.type)}
                          className="flex items-start gap-2.5 p-3 rounded-lg border text-left transition-colors"
                          style={{
                            borderColor: active ? 'var(--ghp-accent)' : 'var(--ghp-border)',
                            backgroundColor: active ? 'var(--ghp-selected)' : 'var(--ghp-canvas)',
                          }}
                        >
                          <div className="mt-0.5" style={{ color: active ? 'var(--ghp-accent)' : 'var(--ghp-fg-muted)' }}>
                            <Icon size={16} />
                          </div>
                          <div>
                            <div className="text-xs font-semibold ghp-text">{meta.label}</div>
                            <div className="text-[11px] ghp-text-muted">{meta.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {newFieldType === 'single_select' && (
                  <div className="space-y-2 pt-2">
                    <label className="block text-xs font-semibold ghp-text">Options</label>
                    {newOptions.map((opt, idx) => {
                      const styles = getOptionColorStyles(opt.color);
                      return (
                        <div key={opt.id} className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const nextColor =
                                PM_COLORS[(PM_COLORS.indexOf(opt.color) + 1) % PM_COLORS.length];
                              setNewOptions((prev) =>
                                prev.map((o, i) => (i === idx ? { ...o, color: nextColor } : o))
                              );
                            }}
                            title="Click to cycle color"
                            className="w-6 h-6 rounded-full shrink-0 border flex items-center justify-center"
                            style={{ backgroundColor: styles.bg, borderColor: styles.dot }}
                          >
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: styles.dot }} />
                          </button>
                          <input
                            type="text"
                            value={opt.name}
                            onChange={(e) =>
                              setNewOptions((prev) =>
                                prev.map((o, i) => (i === idx ? { ...o, name: e.target.value } : o))
                              )
                            }
                            placeholder={`Option ${idx + 1}`}
                            className="flex-1 px-2.5 py-1 text-xs rounded-md ghp-input"
                          />
                          {newOptions.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setNewOptions((prev) => prev.filter((_, i) => i !== idx))}
                              className="p-1 rounded ghp-btn-ghost"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() =>
                        setNewOptions((prev) => [
                          ...prev,
                          {
                            id: `opt_${Date.now()}_${prev.length}`,
                            name: '',
                            color: PM_COLORS[prev.length % PM_COLORS.length],
                            description: '',
                          },
                        ])
                      }
                      className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-md ghp-btn"
                    >
                      <Plus size={13} /> Add option
                    </button>
                  </div>
                )}

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={creatingField || !newFieldName.trim()}
                    className="px-4 py-1.5 rounded-md text-sm font-medium ghp-btn-primary disabled:opacity-50"
                  >
                    {creatingField ? 'Creating...' : 'Save field'}
                  </button>
                </div>
              </form>
            )}

            {selectedField && (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b ghp-border pb-3">
                  <div>
                    <h3 className="text-base font-semibold ghp-text">{selectedField.name}</h3>
                    <p className="text-xs ghp-text-muted capitalize">
                      Field type: {selectedField.field_type.replace('_', ' ')}
                    </p>
                  </div>
                  {!selectedField.is_system && (
                    confirmDeleteFieldId === selectedField.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteField(selectedField.id);
                            setConfirmDeleteFieldId(null);
                            setSection('project');
                          }}
                          className="px-2.5 py-1 rounded-md text-xs font-medium text-white"
                          style={{ backgroundColor: 'var(--ghp-danger)' }}
                        >
                          Confirm delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteFieldId(null)}
                          className="px-2 py-1 rounded-md text-xs ghp-btn"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteFieldId(selectedField.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs border"
                        style={{
                          color: 'var(--ghp-danger)',
                          borderColor: 'var(--ghp-danger)',
                          backgroundColor: 'var(--ghp-danger-subtle)',
                        }}
                      >
                        <Trash2 size={13} /> Delete field
                      </button>
                    )
                  )}
                </div>

                {/* Rename field */}
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold ghp-text mb-1">Field name</label>
                    <input
                      type="text"
                      value={editingFieldName || selectedField.name}
                      onChange={(e) => setEditingFieldName(e.target.value)}
                      disabled={selectedField.is_system}
                      className="w-full px-3 py-1.5 text-sm rounded-md ghp-input disabled:opacity-60"
                    />
                  </div>
                  {!selectedField.is_system && (
                    <button
                      type="button"
                      onClick={() => onUpdateField(selectedField.id, { name: editingFieldName })}
                      className="px-3 py-1.5 rounded-md text-xs font-medium ghp-btn"
                    >
                      Rename
                    </button>
                  )}
                </div>

                {/* Single Select Options Editor */}
                {selectedField.field_type === 'single_select' && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold ghp-text">
                      Options ({getSingleSelectOptions(selectedField).length})
                    </div>
                    <div className="rounded-lg border ghp-border divide-y ghp-border-muted">
                      {getSingleSelectOptions(selectedField).map((opt) => {
                        const styles = getOptionColorStyles(opt.color);
                        return (
                          <div key={opt.id} className="p-3 flex flex-col sm:flex-row sm:items-center gap-2.5">
                            <div className="flex items-center gap-2 flex-1">
                              <button
                                type="button"
                                onClick={() => {
                                  const nextColor =
                                    PM_COLORS[(PM_COLORS.indexOf(opt.color) + 1) % PM_COLORS.length];
                                  handleUpdateOption(selectedField, opt.id, { color: nextColor });
                                }}
                                title="Click to change color"
                                className="w-6 h-6 rounded-full shrink-0 border flex items-center justify-center"
                                style={{ backgroundColor: styles.bg, borderColor: styles.dot }}
                              >
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: styles.dot }} />
                              </button>
                              <input
                                type="text"
                                defaultValue={opt.name}
                                onBlur={(e) => {
                                  if (e.target.value.trim() && e.target.value !== opt.name) {
                                    handleUpdateOption(selectedField, opt.id, {
                                      name: e.target.value.trim(),
                                    });
                                  }
                                }}
                                className="w-36 px-2 py-1 text-xs font-medium rounded ghp-input"
                              />
                              <input
                                type="text"
                                defaultValue={opt.description || ''}
                                placeholder="Description..."
                                onBlur={(e) => {
                                  if (e.target.value !== (opt.description || '')) {
                                    handleUpdateOption(selectedField, opt.id, {
                                      description: e.target.value,
                                    });
                                  }
                                }}
                                className="flex-1 px-2 py-1 text-xs rounded ghp-input"
                              />
                            </div>
                            {getSingleSelectOptions(selectedField).length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteOption(selectedField, opt.id)}
                                className="p-1.5 rounded ghp-btn-ghost self-end sm:self-auto"
                                title="Delete option"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Add new option row */}
                    <div className="rounded-lg border ghp-border ghp-subtle p-3 space-y-2">
                      <div className="text-xs font-semibold ghp-text">Add option</div>
                      <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-1">
                          {PM_COLORS.map((c) => {
                            const s = getOptionColorStyles(c);
                            return (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setAddOptColor(c)}
                                className="w-5 h-5 rounded-full flex items-center justify-center border"
                                style={{
                                  backgroundColor: s.bg,
                                  borderColor: addOptColor === c ? s.dot : 'transparent',
                                  boxShadow: addOptColor === c ? `0 0 0 1px ${s.dot}` : 'none',
                                }}
                                title={c}
                              >
                                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.dot }} />
                              </button>
                            );
                          })}
                        </div>
                        <input
                          type="text"
                          value={addOptName}
                          onChange={(e) => setAddOptName(e.target.value)}
                          placeholder="Option label..."
                          className="flex-1 min-w-[140px] px-2.5 py-1 text-xs rounded-md ghp-input"
                        />
                        <input
                          type="text"
                          value={addOptDesc}
                          onChange={(e) => setAddOptDesc(e.target.value)}
                          placeholder="Description (optional)"
                          className="flex-1 min-w-[140px] px-2.5 py-1 text-xs rounded-md ghp-input"
                        />
                        <button
                          type="button"
                          disabled={savingField || !addOptName.trim()}
                          onClick={() => handleAddOptionToField(selectedField)}
                          className="px-3 py-1 rounded-md text-xs font-medium ghp-btn-primary disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Iteration Editor */}
                {selectedField.field_type === 'iteration' && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold ghp-text">
                      Iterations ({getIterationOptions(selectedField).length})
                    </div>
                    <div className="rounded-lg border ghp-border divide-y ghp-border-muted">
                      {getIterationOptions(selectedField).map((iter) => (
                        <div key={iter.id} className="p-3 flex items-center justify-between gap-3">
                          <div>
                            <div className="text-xs font-semibold ghp-text">{iter.title}</div>
                            <div className="text-[11px] ghp-text-muted">
                              Starts {iter.start_date} · {iter.duration} days
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteIteration(selectedField, iter.id)}
                            className="p-1.5 rounded ghp-btn-ghost"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border ghp-border ghp-subtle p-3 space-y-2">
                      <div className="text-xs font-semibold ghp-text">Add iteration</div>
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={addIterTitle}
                          onChange={(e) => setAddIterTitle(e.target.value)}
                          placeholder="e.g. Sprint 4"
                          className="flex-1 min-w-[120px] px-2.5 py-1 text-xs rounded-md ghp-input"
                        />
                        <input
                          type="date"
                          value={addIterStart}
                          onChange={(e) => setAddIterStart(e.target.value)}
                          className="px-2.5 py-1 text-xs rounded-md ghp-input"
                        />
                        <input
                          type="number"
                          min={1}
                          max={90}
                          value={addIterDuration}
                          onChange={(e) => setAddIterDuration(Number(e.target.value))}
                          className="w-20 px-2.5 py-1 text-xs rounded-md ghp-input"
                          title="Duration in days"
                        />
                        <span className="text-xs ghp-text-muted">days</span>
                        <button
                          type="button"
                          disabled={savingField || !addIterTitle.trim()}
                          onClick={() => handleAddIteration(selectedField)}
                          className="px-3 py-1 rounded-md text-xs font-medium ghp-btn-primary disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
