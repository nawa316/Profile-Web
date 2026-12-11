'use client';

import React, { useState } from 'react';
import {
  X,
  Table2,
  Columns3,
  GanttChart,
  Kanban,
  Users,
  Rocket,
  Bug,
  Check,
  Sparkles,
} from 'lucide-react';
import type { PMProjectTemplate } from '@/lib/types';

interface TemplateInfo {
  id: PMProjectTemplate;
  section: 'featured' | 'scratch';
  name: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  defaultTitle: string;
  previewType: 'table' | 'board' | 'roadmap';
  badges: string[];
}

const TEMPLATES: TemplateInfo[] = [
  {
    id: 'kanban',
    section: 'featured',
    name: 'Kanban',
    description: 'Visualize work with Backlog, Ready, In Progress, In Review, and Done columns.',
    icon: Kanban,
    defaultTitle: 'Kanban Board',
    previewType: 'board',
    badges: ['Board', 'Status', 'Priority', 'Iteration'],
  },
  {
    id: 'team_planning',
    section: 'featured',
    name: 'Team planning',
    description: 'Manage sprints with iterations, priorities, sizes, and grouped backlog.',
    icon: Users,
    defaultTitle: 'Sprint Planning',
    previewType: 'board',
    badges: ['Iterations', 'Board', 'Backlog', 'Roadmap'],
  },
  {
    id: 'feature_release',
    section: 'featured',
    name: 'Feature release',
    description: 'Coordinate milestones and timelines with a Roadmap-first workflow.',
    icon: Rocket,
    defaultTitle: 'Feature Release Roadmap',
    previewType: 'roadmap',
    badges: ['Roadmap', 'Start & Target Date', 'Priority'],
  },
  {
    id: 'bug_tracker',
    section: 'featured',
    name: 'Bug tracker',
    description: 'Triage, prioritize, and track bugs in a structured spreadsheet table.',
    icon: Bug,
    defaultTitle: 'Bug Tracker',
    previewType: 'table',
    badges: ['Table', 'Priority', 'Labels'],
  },
  {
    id: 'table',
    section: 'scratch',
    name: 'Table',
    description: 'Start with a spreadsheet-style table with custom columns and filters.',
    icon: Table2,
    defaultTitle: 'Untitled Project',
    previewType: 'table',
    badges: ['Table', 'Board', 'Roadmap'],
  },
  {
    id: 'board',
    section: 'scratch',
    name: 'Board',
    description: 'Start with a clean drag-and-drop Kanban board grouped by Status.',
    icon: Columns3,
    defaultTitle: 'Untitled Board',
    previewType: 'board',
    badges: ['Board', 'Table', 'Roadmap'],
  },
  {
    id: 'roadmap',
    section: 'scratch',
    name: 'Roadmap',
    description: 'Start with an interactive timeline roadmap to plan dates and milestones.',
    icon: GanttChart,
    defaultTitle: 'Untitled Roadmap',
    previewType: 'roadmap',
    badges: ['Roadmap', 'Table', 'Board'],
  },
];

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: {
    title: string;
    description: string;
    template: PMProjectTemplate;
    seed_sample_items: boolean;
  }) => Promise<void>;
}

export default function CreateProjectModal({
  isOpen,
  onClose,
  onCreate,
}: CreateProjectModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<PMProjectTemplate>('kanban');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [seedSamples, setSeedSamples] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const currentTpl = TEMPLATES.find((t) => t.id === selectedTemplate) || TEMPLATES[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || currentTpl.defaultTitle;
    setError('');
    setSubmitting(true);
    try {
      await onCreate({
        title: finalTitle,
        description: description.trim(),
        template: selectedTemplate,
        seed_sample_items: seedSamples,
      });
      setTitle('');
      setDescription('');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create project');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="ghp-overlay w-full max-w-4xl rounded-xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b ghp-border ghp-subtle">
          <div className="flex items-center gap-2">
            <Sparkles size={16} style={{ color: 'var(--ghp-accent)' }} />
            <h2 className="text-base font-semibold ghp-text">Create project</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md ghp-btn-ghost"
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body Split */}
        <div className="flex flex-col md:flex-row flex-1 overflow-hidden">
          {/* Left Template Sidebar */}
          <div className="w-full md:w-64 border-b md:border-b-0 md:border-r ghp-border ghp-subtle p-3 overflow-y-auto ghp-scroll shrink-0">
            <div className="text-[11px] font-semibold uppercase tracking-wider ghp-text-muted px-2.5 py-1.5">
              Start from scratch
            </div>
            <div className="space-y-0.5 mb-3">
              {TEMPLATES.filter((t) => t.section === 'scratch').map((tpl) => {
                const Icon = tpl.icon;
                const active = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-sm transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--ghp-selected)' : 'transparent',
                      color: active ? 'var(--ghp-accent)' : 'var(--ghp-fg)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Icon size={16} className="shrink-0" />
                    <span>{tpl.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] font-semibold uppercase tracking-wider ghp-text-muted px-2.5 py-1.5 border-t ghp-border-muted pt-3">
              Featured templates
            </div>
            <div className="space-y-0.5">
              {TEMPLATES.filter((t) => t.section === 'featured').map((tpl) => {
                const Icon = tpl.icon;
                const active = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-left text-sm transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--ghp-selected)' : 'transparent',
                      color: active ? 'var(--ghp-accent)' : 'var(--ghp-fg)',
                      fontWeight: active ? 600 : 400,
                    }}
                  >
                    <Icon size={16} className="shrink-0" />
                    <span>{tpl.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Preview & Form */}
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-y-auto ghp-scroll p-6 ghp-surface">
            <div className="mb-5">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-semibold ghp-text">{currentTpl.name}</h3>
              </div>
              <p className="text-sm ghp-text-muted">{currentTpl.description}</p>
              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {currentTpl.badges.map((b) => (
                  <span
                    key={b}
                    className="text-[11px] px-2 py-0.5 rounded-full border ghp-border ghp-subtle ghp-text-muted font-medium"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            {/* Visual Template Miniature */}
            <div className="rounded-lg border ghp-border ghp-inset p-4 mb-5">
              {currentTpl.previewType === 'board' && (
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { name: 'Todo', color: 'var(--ghp-c-GREEN-dot)', count: 2 },
                    { name: 'In Progress', color: 'var(--ghp-c-YELLOW-dot)', count: 1 },
                    { name: 'Done', color: 'var(--ghp-c-PURPLE-dot)', count: 2 },
                  ].map((col) => (
                    <div key={col.name} className="rounded-md border ghp-border ghp-subtle p-2">
                      <div className="flex items-center gap-1.5 mb-2">
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col.color }} />
                        <span className="text-[11px] font-semibold ghp-text">{col.name}</span>
                        <span className="text-[10px] ghp-text-muted ml-auto">{col.count}</span>
                      </div>
                      <div className="space-y-1.5">
                        {Array.from({ length: col.count }).map((_, i) => (
                          <div key={i} className="h-9 rounded border ghp-border ghp-surface p-1.5 flex flex-col justify-between">
                            <div className="h-2 w-3/4 rounded-full" style={{ backgroundColor: 'var(--ghp-border)' }} />
                            <div className="flex gap-1">
                              <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: col.color, opacity: 0.5 }} />
                              <div className="h-1.5 w-6 rounded-full" style={{ backgroundColor: 'var(--ghp-border)' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {currentTpl.previewType === 'table' && (
                <div className="rounded-md border ghp-border ghp-surface overflow-hidden">
                  <div className="grid grid-cols-12 gap-2 px-3 py-1.5 border-b ghp-border ghp-subtle text-[10px] font-semibold ghp-text-muted">
                    <div className="col-span-5">Title</div>
                    <div className="col-span-3">Status</div>
                    <div className="col-span-2">Priority</div>
                    <div className="col-span-2">Size</div>
                  </div>
                  {[
                    { c: 'var(--ghp-c-GREEN-dot)', p: 'var(--ghp-c-RED-dot)' },
                    { c: 'var(--ghp-c-YELLOW-dot)', p: 'var(--ghp-c-ORANGE-dot)' },
                    { c: 'var(--ghp-c-PURPLE-dot)', p: 'var(--ghp-c-YELLOW-dot)' },
                  ].map((r, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 px-3 py-2 border-b last:border-b-0 ghp-border-muted items-center">
                      <div className="col-span-5 h-2 rounded-full" style={{ backgroundColor: 'var(--ghp-border)', width: `${70 + i * 8}%` }} />
                      <div className="col-span-3">
                        <span className="inline-block h-3.5 w-14 rounded-full" style={{ backgroundColor: r.c, opacity: 0.35 }} />
                      </div>
                      <div className="col-span-2">
                        <span className="inline-block h-3.5 w-8 rounded-full" style={{ backgroundColor: r.p, opacity: 0.35 }} />
                      </div>
                      <div className="col-span-2 h-2 w-6 rounded-full" style={{ backgroundColor: 'var(--ghp-border)' }} />
                    </div>
                  ))}
                </div>
              )}

              {currentTpl.previewType === 'roadmap' && (
                <div className="rounded-md border ghp-border ghp-surface overflow-hidden">
                  <div className="grid grid-cols-12 border-b ghp-border ghp-subtle text-[10px] font-semibold ghp-text-muted">
                    <div className="col-span-4 px-2.5 py-1.5 border-r ghp-border">Title</div>
                    <div className="col-span-8 grid grid-cols-4 text-center py-1.5">
                      <span>Week 1</span>
                      <span>Week 2</span>
                      <span>Week 3</span>
                      <span>Week 4</span>
                    </div>
                  </div>
                  {[
                    { left: '5%', width: '35%', color: 'var(--ghp-c-PURPLE-dot)' },
                    { left: '25%', width: '42%', color: 'var(--ghp-c-YELLOW-dot)' },
                    { left: '55%', width: '38%', color: 'var(--ghp-c-GREEN-dot)' },
                  ].map((bar, i) => (
                    <div key={i} className="grid grid-cols-12 border-b last:border-b-0 ghp-border-muted items-center h-8">
                      <div className="col-span-4 px-2.5 border-r ghp-border h-full flex items-center">
                        <div className="h-2 w-3/4 rounded-full" style={{ backgroundColor: 'var(--ghp-border)' }} />
                      </div>
                      <div className="col-span-8 relative h-full flex items-center px-2">
                        <div
                          className="h-4 rounded-full absolute"
                          style={{ left: bar.left, width: bar.width, backgroundColor: bar.color, opacity: 0.75 }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && (
              <div
                className="mb-4 px-3 py-2 rounded-md text-xs border"
                style={{
                  backgroundColor: 'var(--ghp-danger-subtle)',
                  borderColor: 'var(--ghp-danger)',
                  color: 'var(--ghp-danger)',
                }}
              >
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold ghp-text mb-1.5">
                  Project name <span style={{ color: 'var(--ghp-danger)' }}>*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={currentTpl.defaultTitle}
                  className="w-full px-3 py-2 text-sm rounded-md ghp-input"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-semibold ghp-text mb-1.5">
                  Short description <span className="ghp-text-muted font-normal">(optional)</span>
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the goal or scope of this project..."
                  className="w-full px-3 py-2 text-sm rounded-md ghp-input"
                />
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <button
                  type="button"
                  onClick={() => setSeedSamples(!seedSamples)}
                  className="w-4 h-4 rounded flex items-center justify-center border transition-colors"
                  style={{
                    backgroundColor: seedSamples ? 'var(--ghp-accent)' : 'var(--ghp-canvas)',
                    borderColor: seedSamples ? 'var(--ghp-accent)' : 'var(--ghp-border)',
                  }}
                >
                  {seedSamples && <Check size={12} className="text-white" />}
                </button>
                <span className="text-xs ghp-text-muted">
                  Include sample tasks to explore Table, Board, and Roadmap right away
                </span>
              </label>
            </div>

            <div className="mt-6 pt-4 border-t ghp-border flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded-md text-sm font-medium ghp-btn"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-1.5 rounded-md text-sm font-medium ghp-btn-primary disabled:opacity-60"
              >
                {submitting ? 'Creating...' : 'Create project'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
