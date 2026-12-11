'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Table2,
  Columns3,
  GanttChart,
  Plus,
  Search,
  X,
  ChevronDown,
  BarChart3,
  Info,
  Settings,
  SlidersHorizontal,
  Layers,
  ArrowUpDown,
  Copy,
  Trash2,
  Pencil,
  Check,
  Sun,
  Moon,
  Menu,
  Filter,
} from 'lucide-react';
import { projectApi } from '@/lib/api';
import type {
  PMColor,
  PMField,
  PMFieldOption,
  PMFieldType,
  PMItem,
  PMIterationOption,
  PMProject,
  PMProjectDetail,
  PMView,
  PMViewLayout,
  UpdatePMItemInput,
  UpdatePMViewInput,
} from '@/lib/types';
import { useTheme } from '@/context/ThemeContext';
import { useSidebar } from '@/context/SidebarContext';
import {
  filterItems,
  getSingleSelectOptions,
  sortItems,
} from '../utils';
import TableView from './TableView';
import BoardView from './BoardView';
import RoadmapView from './RoadmapView';
import ItemDetailDrawer from './ItemDetailDrawer';
import FieldSettingsModal from './FieldSettingsModal';
import InsightsModal from './InsightsModal';
import ReadmeDrawer from './ReadmeDrawer';
import ConfirmDeleteModal from './ConfirmDeleteModal';

interface ProjectWorkspaceProps {
  initialDetail: PMProjectDetail;
}

function LayoutIcon({ layout, size = 14 }: { layout: PMViewLayout; size?: number }) {
  if (layout === 'board') return <Columns3 size={size} className="shrink-0" />;
  if (layout === 'roadmap') return <GanttChart size={size} className="shrink-0" />;
  return <Table2 size={size} className="shrink-0" />;
}

export default function ProjectWorkspace({ initialDetail }: ProjectWorkspaceProps) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { toggleSidebar } = useSidebar();

  const [project, setProject] = useState<PMProject>(initialDetail.project);
  const [fields, setFields] = useState<PMField[]>(initialDetail.fields);
  const [views, setViews] = useState<PMView[]>(initialDetail.views);
  const [items, setItems] = useState<PMItem[]>(initialDetail.items);

  const [activeViewId, setActiveViewId] = useState<number>(initialDetail.views[0]?.id ?? 0);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

  // Inline project title editing
  const [editingProjTitle, setEditingProjTitle] = useState(false);
  const [projTitleDraft, setProjTitleDraft] = useState(initialDetail.project.title);

  // View tab menus & renaming
  const [viewMenuId, setViewMenuId] = useState<number | null>(null);
  const [renamingViewId, setRenamingViewId] = useState<number | null>(null);
  const [renameViewDraft, setRenameViewDraft] = useState('');

  // Toolbar popovers
  const [openPopover, setOpenPopover] = useState<
    null | 'layout' | 'fields' | 'group' | 'sort' | 'filter-help'
  >(null);

  // Modals & Drawers
  const [settingsModal, setSettingsModal] = useState<{
    open: boolean;
    tab: 'fields' | 'new-field' | 'project';
    fieldId?: number | null;
  }>({ open: false, tab: 'fields', fieldId: null });
  const [insightsOpen, setInsightsOpen] = useState(false);
  const [readmeOpen, setReadmeOpen] = useState(false);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false);
  const [deletingProject, setDeletingProject] = useState(false);
  const [deleteProjectError, setDeleteProjectError] = useState('');

  const filterInputRef = useRef<HTMLInputElement>(null);
  const filterSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeView = useMemo(
    () => views.find((v) => v.id === activeViewId) || views[0] || null,
    [views, activeViewId]
  );

  const [filterText, setFilterText] = useState(activeView?.filter_query || '');

  useEffect(() => {
    setFilterText(activeView?.filter_query || '');
  }, [activeView?.id]);

  const selectedItem = useMemo(
    () => items.find((i) => i.id === selectedItemId) || null,
    [items, selectedItemId]
  );

  // Filtered and sorted items
  const displayedItems = useMemo(() => {
    const filtered = filterItems(items, filterText, fields);
    if (!activeView) return filtered;
    return sortItems(filtered, activeView.sort_field, activeView.sort_direction || 'asc', fields);
  }, [items, filterText, fields, activeView]);

  // Suggestions for GitHub-style filter bar
  const filterSuggestions = useMemo(() => {
    const list: Array<{ label: string; token: string; desc: string }> = [
      { label: 'is:open', token: 'is:open', desc: 'Open items' },
      { label: 'is:closed', token: 'is:closed', desc: 'Closed items' },
      { label: 'is:draft', token: 'is:draft', desc: 'Draft items' },
      { label: 'is:issue', token: 'is:issue', desc: 'Issue items' },
      { label: 'no:assignee', token: 'no:assignee', desc: 'Unassigned items' },
    ];
    fields
      .filter((f) => f.field_type === 'single_select')
      .slice(0, 2)
      .forEach((f) => {
        const key = f.name.toLowerCase().replace(/\s+/g, '-');
        getSingleSelectOptions(f)
          .slice(0, 3)
          .forEach((opt) => {
            const val = opt.name.includes(' ') ? `"${opt.name}"` : opt.name;
            list.push({
              label: `${key}:${val}`,
              token: `${key}:${val}`,
              desc: `${f.name} is ${opt.name}`,
            });
          });
      });
    return list;
  }, [fields]);

  const appendFilterToken = (token: string) => {
    const next = filterText.trim() ? `${filterText.trim()} ${token}` : token;
    handleFilterChange(next);
    filterInputRef.current?.focus();
  };

  // ============== HANDLERS ==============
  const handleUpdateProject = async (patch: Partial<PMProject>) => {
    setProject((prev) => ({ ...prev, ...patch }));
    const updated = await projectApi.update(project.id, patch);
    setProject(updated);
  };

  const handleDeleteProject = async () => {
    setDeleteProjectError('');
    setConfirmDeleteProject(true);
  };

  const handleConfirmDeleteProject = async () => {
    setDeletingProject(true);
    setDeleteProjectError('');
    try {
      await projectApi.delete(project.id);
      router.push('/admin/projects');
    } catch (err: unknown) {
      setDeleteProjectError(err instanceof Error ? err.message : 'Failed to delete project');
      setDeletingProject(false);
    }
  };

  const handleUpdateView = async (viewId: number, patch: Partial<PMView>) => {
    setViews((prev) => prev.map((v) => (v.id === viewId ? { ...v, ...patch } : v)));
    try {
      const updated = await projectApi.updateView(project.id, viewId, patch as UpdatePMViewInput);
      setViews((prev) => prev.map((v) => (v.id === viewId ? updated : v)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleFilterChange = (nextQuery: string) => {
    setFilterText(nextQuery);
    if (!activeView) return;
    setViews((prev) =>
      prev.map((v) => (v.id === activeView.id ? { ...v, filter_query: nextQuery } : v))
    );
    if (filterSaveTimer.current) clearTimeout(filterSaveTimer.current);
    filterSaveTimer.current = setTimeout(() => {
      projectApi.updateView(project.id, activeView.id, { filter_query: nextQuery }).catch(console.error);
    }, 450);
  };

  const handleCreateView = async (layout: PMViewLayout = 'table', cloneFrom?: PMView) => {
    const baseName = cloneFrom
      ? `${cloneFrom.name} (copy)`
      : `View ${views.length + 1}`;
    const created = await projectApi.createView(project.id, {
      name: baseName,
      layout: cloneFrom ? cloneFrom.layout : layout,
      filter_query: cloneFrom?.filter_query || '',
      group_by_field_id: cloneFrom?.group_by_field_id,
      sort_field: cloneFrom?.sort_field,
      sort_direction: cloneFrom?.sort_direction,
      visible_fields: cloneFrom?.visible_fields,
      roadmap_start_field_id: cloneFrom?.roadmap_start_field_id,
      roadmap_end_field_id: cloneFrom?.roadmap_end_field_id,
      roadmap_zoom: cloneFrom?.roadmap_zoom,
    });
    setViews((prev) => [...prev, created]);
    setActiveViewId(created.id);
  };

  const handleDeleteView = async (viewId: number) => {
    if (views.length <= 1) return;
    await projectApi.deleteView(project.id, viewId);
    const remaining = views.filter((v) => v.id !== viewId);
    setViews(remaining);
    if (activeViewId === viewId && remaining[0]) {
      setActiveViewId(remaining[0].id);
    }
  };

  const handleCreateItem = async (
    title: string,
    presetFieldValues?: Record<string, string | number | null>
  ) => {
    const created = await projectApi.createItem(project.id, {
      title,
      item_type: 'draft',
      state: 'open',
      field_values: presetFieldValues || {},
    });
    setItems((prev) => [...prev, created]);
  };

  const handleUpdateItem = async (itemId: number, patch: Partial<PMItem>) => {
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, ...patch } : i)));
    try {
      const updated = await projectApi.updateItem(project.id, itemId, patch as UpdatePMItemInput);
      setItems((prev) =>
        prev.map((i) =>
          i.id === itemId ? { ...updated, comment_count: i.comment_count ?? 0 } : i
        )
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (itemId: number) => {
    const previousItems = items;
    setItems((prev) => prev.filter((i) => i.id !== itemId));
    if (selectedItemId === itemId) setSelectedItemId(null);
    try {
      await projectApi.deleteItem(project.id, itemId);
    } catch (err) {
      console.error('Failed to delete item:', err);
      setItems(previousItems);
      alert('Gagal menghapus item. Silakan coba lagi.');
    }
  };

  const handleDuplicateItem = async (item: PMItem) => {
    const created = await projectApi.createItem(project.id, {
      title: `${item.title} (copy)`,
      body: item.body,
      item_type: item.item_type,
      state: 'open',
      assignees: item.assignees,
      labels: item.labels,
      field_values: item.field_values,
    });
    setItems((prev) => [...prev, created]);
  };

  const handleCreateField = async (
    name: string,
    fieldType: PMFieldType,
    options?: (PMFieldOption | PMIterationOption)[]
  ): Promise<PMField> => {
    const created = await projectApi.createField(project.id, {
      name,
      field_type: fieldType,
      options,
    });
    setFields((prev) => [...prev, created]);

    // Auto-show the new field in the active view
    if (activeView) {
      const nextVisible = [...(activeView.visible_fields || []), `field:${created.id}`];
      handleUpdateView(activeView.id, { visible_fields: nextVisible });
    }
    return created;
  };

  const handleUpdateField = async (
    fieldId: number,
    patch: { name?: string; options?: (PMFieldOption | PMIterationOption)[] }
  ) => {
    const updated = await projectApi.updateField(project.id, fieldId, patch);
    setFields((prev) => prev.map((f) => (f.id === fieldId ? updated : f)));
  };

  const handleDeleteField = async (fieldId: number) => {
    await projectApi.deleteField(project.id, fieldId);
    setFields((prev) => prev.filter((f) => f.id !== fieldId));
  };

  const handleAddColumnOption = async (field: PMField, name: string, color: PMColor) => {
    const current = getSingleSelectOptions(field);
    const next = [...current, { id: `opt_${Date.now()}`, name, color, description: '' }];
    await handleUpdateField(field.id, { options: next });
  };

  const handleToggleVisibleField = (key: string) => {
    if (!activeView) return;
    const current = activeView.visible_fields || [];
    const next = current.includes(key)
      ? current.filter((k) => k !== key)
      : [...current, key];
    handleUpdateView(activeView.id, { visible_fields: next });
  };

  const groupableFields = useMemo(
    () => fields.filter((f) => f.field_type === 'single_select' || f.field_type === 'iteration'),
    [fields]
  );

  return (
    <div className="ghp-root h-screen flex flex-col overflow-hidden">
      {/* Click-away backdrop for toolbar popovers and view tab menu */}
      {(openPopover !== null || viewMenuId !== null) && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => {
            setOpenPopover(null);
            setViewMenuId(null);
          }}
        />
      )}

      {/* 1. Project Header Bar */}
      <header className="px-4 py-2.5 border-b ghp-border ghp-subtle shrink-0">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={toggleSidebar}
              className="p-1.5 rounded-md ghp-btn-ghost lg:hidden"
              aria-label="Toggle Sidebar"
            >
              <Menu size={18} />
            </button>

            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ghp-btn-ghost shrink-0"
              title="Back to Projects"
            >
              <ArrowLeft size={14} />
              <span className="hidden sm:inline">Projects</span>
            </Link>

            <span className="ghp-text-subtle">/</span>

            {editingProjTitle ? (
              <input
                type="text"
                value={projTitleDraft}
                onChange={(e) => setProjTitleDraft(e.target.value)}
                onBlur={() => {
                  if (projTitleDraft.trim() && projTitleDraft.trim() !== project.title) {
                    handleUpdateProject({ title: projTitleDraft.trim() });
                  }
                  setEditingProjTitle(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (projTitleDraft.trim() && projTitleDraft.trim() !== project.title) {
                      handleUpdateProject({ title: projTitleDraft.trim() });
                    }
                    setEditingProjTitle(false);
                  } else if (e.key === 'Escape') {
                    setProjTitleDraft(project.title);
                    setEditingProjTitle(false);
                  }
                }}
                className="px-2 py-0.5 text-base font-semibold rounded ghp-input min-w-[180px]"
                autoFocus
              />
            ) : (
              <button
                type="button"
                onClick={() => {
                  setProjTitleDraft(project.title);
                  setEditingProjTitle(true);
                }}
                className="text-base font-semibold ghp-text truncate hover:underline text-left"
                title="Click to rename project"
              >
                {project.title}
              </button>
            )}

            <span className="text-xs ghp-text-muted shrink-0 hidden sm:inline">#{project.id}</span>

            {project.status === 'closed' && (
              <span
                className="text-[11px] px-2 py-0.5 rounded-full font-medium shrink-0"
                style={{
                  backgroundColor: 'var(--ghp-c-PURPLE-bg)',
                  color: 'var(--ghp-c-PURPLE-fg)',
                  border: '1px solid var(--ghp-c-PURPLE-border)',
                }}
              >
                Closed
              </span>
            )}
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setInsightsOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium ghp-btn-ghost"
              title="Project Insights"
            >
              <BarChart3 size={15} />
              <span className="hidden md:inline">Insights</span>
            </button>

            <button
              type="button"
              onClick={() => setReadmeOpen(true)}
              className="p-1.5 rounded-md ghp-btn-ghost"
              title="Project README & info"
            >
              <Info size={16} />
            </button>

            <button
              type="button"
              onClick={() => setSettingsModal({ open: true, tab: 'fields', fieldId: fields[0]?.id })}
              className="p-1.5 rounded-md ghp-btn-ghost"
              title="Settings & custom fields"
            >
              <Settings size={16} />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-1.5 rounded-md ghp-btn-ghost"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>
        </div>
      </header>

      {/* 2. View Tabs Bar (Exact GitHub Projects Horizontal Tabs) */}
      <div className="relative z-40 px-4 pt-2 border-b ghp-border ghp-subtle flex items-center gap-1 overflow-x-auto ghp-scroll shrink-0">
        {views.map((view) => {
          const isActive = activeView?.id === view.id;
          return (
            <div key={view.id} className="relative shrink-0">
              <div
                className={`flex items-center gap-1.5 px-3 py-2 text-xs rounded-t-md border-t border-l border-r transition-colors cursor-pointer select-none ${
                  isActive ? 'ghp-surface ghp-text font-semibold -mb-[1px]' : 'border-transparent ghp-text-muted hover:ghp-text'
                }`}
                style={{
                  borderColor: isActive ? 'var(--ghp-border)' : 'transparent',
                  borderBottomColor: isActive ? 'var(--ghp-canvas)' : 'transparent',
                  boxShadow: isActive ? 'inset 0 2px 0 0 var(--ghp-tab-active-border)' : undefined,
                }}
                onClick={() => setActiveViewId(view.id)}
              >
                <LayoutIcon layout={view.layout} size={14} />

                {renamingViewId === view.id ? (
                  <input
                    type="text"
                    value={renameViewDraft}
                    onChange={(e) => setRenameViewDraft(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onBlur={() => {
                      if (renameViewDraft.trim()) {
                        handleUpdateView(view.id, { name: renameViewDraft.trim() });
                      }
                      setRenamingViewId(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (renameViewDraft.trim()) {
                          handleUpdateView(view.id, { name: renameViewDraft.trim() });
                        }
                        setRenamingViewId(null);
                      } else if (e.key === 'Escape') {
                        setRenamingViewId(null);
                      }
                    }}
                    className="w-28 px-1 py-0.5 text-xs rounded ghp-input"
                    autoFocus
                  />
                ) : (
                  <span
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setRenamingViewId(view.id);
                      setRenameViewDraft(view.name);
                    }}
                  >
                    {view.name}
                  </span>
                )}

                {isActive && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewMenuId(viewMenuId === view.id ? null : view.id);
                    }}
                    className="p-0.5 rounded hover:bg-black/10 ml-0.5"
                    title="View options"
                  >
                    <ChevronDown size={13} />
                  </button>
                )}
              </div>

              {/* Active View Dropdown Menu */}
              {viewMenuId === view.id && (
                <div
                  className="fixed mt-1 w-52 rounded-lg py-1.5 z-50 ghp-overlay"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="px-3 py-1 text-[11px] font-semibold ghp-text-muted">Layout</div>
                  <div className="grid grid-cols-3 gap-1 px-2 pb-2">
                    {(['table', 'board', 'roadmap'] as PMViewLayout[]).map((lay) => (
                      <button
                        key={lay}
                        type="button"
                        onClick={() => {
                          const patch: Partial<PMView> = { layout: lay };
                          if (lay === 'board' && !view.group_by_field_id) {
                            const statusField = fields.find(
                              (f) => f.is_system || f.name.toLowerCase() === 'status'
                            );
                            if (statusField) patch.group_by_field_id = statusField.id;
                          }
                          handleUpdateView(view.id, patch);
                          setViewMenuId(null);
                        }}
                        className="flex flex-col items-center gap-1 py-1.5 rounded text-[11px] capitalize border"
                        style={{
                          borderColor: view.layout === lay ? 'var(--ghp-accent)' : 'var(--ghp-border)',
                          backgroundColor: view.layout === lay ? 'var(--ghp-selected)' : 'transparent',
                          color: view.layout === lay ? 'var(--ghp-accent)' : 'var(--ghp-fg)',
                        }}
                      >
                        <LayoutIcon layout={lay} size={14} />
                        <span>{lay}</span>
                      </button>
                    ))}
                  </div>
                  <div className="my-1 border-t ghp-border-muted" />
                  <button
                    type="button"
                    onClick={() => {
                      setViewMenuId(null);
                      setRenamingViewId(view.id);
                      setRenameViewDraft(view.name);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
                  >
                    <Pencil size={13} /> Rename view
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMenuId(null);
                      handleCreateView(view.layout, view);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
                  >
                    <Copy size={13} /> Duplicate view
                  </button>
                  {views.length > 1 && (
                    <>
                      <div className="my-1 border-t ghp-border-muted" />
                      <button
                        type="button"
                        onClick={() => {
                          setViewMenuId(null);
                          handleDeleteView(view.id);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-row-hover"
                        style={{ color: 'var(--ghp-danger)' }}
                      >
                        <Trash2 size={13} /> Delete view
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={() => handleCreateView('table')}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 mb-0.5 rounded-md text-xs font-medium ghp-btn-ghost shrink-0"
          title="New view"
        >
          <Plus size={14} />
          <span>New view</span>
        </button>
      </div>

      {/* 3. Filter & View Controls Bar */}
      {activeView && (
        <div
          className="relative z-40 px-4 py-2 border-b ghp-border ghp-surface flex flex-wrap items-center gap-2 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {/* GitHub Filter Input */}
          <div className="relative flex-1 min-w-[220px]">
            <Filter
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 ghp-text-muted pointer-events-none"
            />
            <input
              ref={filterInputRef}
              type="text"
              value={filterText}
              onFocus={() => setOpenPopover('filter-help')}
              onChange={(e) => handleFilterChange(e.target.value)}
              placeholder='Filter by keyword or field (e.g. status:"In Progress" priority:P0 -is:closed)'
              className="w-full pl-9 pr-24 py-1.5 text-xs rounded-md ghp-input font-mono"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              <span className="text-[11px] ghp-text-muted tabular-nums">
                {displayedItems.length}
                {filterText.trim() ? ` / ${items.length}` : ''}
              </span>
              {filterText && (
                <button
                  type="button"
                  onClick={() => handleFilterChange('')}
                  className="p-0.5 rounded ghp-btn-ghost"
                  title="Clear filter"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            {/* Filter Autocomplete Suggestions */}
            {openPopover === 'filter-help' && (
              <div className="absolute left-0 right-0 top-full mt-1 rounded-lg p-2 z-40 ghp-overlay">
                <div className="flex items-center justify-between px-2 pb-1.5 border-b ghp-border-muted">
                  <span className="text-[11px] font-semibold ghp-text-muted flex items-center gap-1.5">
                    <Search size={12} /> Quick filters (prefix with <code className="px-1 rounded ghp-subtle">-</code> to negate)
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenPopover(null)}
                    className="text-[11px] ghp-text-muted hover:ghp-text"
                  >
                    Close
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pt-1.5 max-h-48 overflow-y-auto">
                  {filterSuggestions.map((s) => (
                    <button
                      key={s.token}
                      type="button"
                      onClick={() => appendFilterToken(s.token)}
                      className="flex items-center justify-between gap-2 px-2 py-1 rounded text-xs ghp-row-hover text-left"
                    >
                      <code className="font-mono font-medium" style={{ color: 'var(--ghp-accent)' }}>
                        {s.label}
                      </code>
                      <span className="text-[11px] ghp-text-muted truncate">{s.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right View Controls */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Layout Quick Switcher */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'layout' ? null : 'layout')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium ghp-btn"
              >
                <LayoutIcon layout={activeView.layout} size={13} />
                <span className="capitalize">{activeView.layout}</span>
                <ChevronDown size={12} />
              </button>
              {openPopover === 'layout' && (
                <div className="absolute right-0 top-full mt-1 w-44 rounded-lg py-1 z-40 ghp-overlay">
                  {(['table', 'board', 'roadmap'] as PMViewLayout[]).map((lay) => (
                    <button
                      key={lay}
                      type="button"
                      onClick={() => {
                        const patch: Partial<PMView> = { layout: lay };
                        if (lay === 'board' && !activeView.group_by_field_id) {
                          const sf = fields.find((f) => f.is_system || f.name.toLowerCase() === 'status');
                          if (sf) patch.group_by_field_id = sf.id;
                        }
                        handleUpdateView(activeView.id, patch);
                        setOpenPopover(null);
                      }}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-text ghp-row-hover capitalize"
                    >
                      <span className="flex items-center gap-2">
                        <LayoutIcon layout={lay} size={13} />
                        {lay}
                      </span>
                      {activeView.layout === lay && <Check size={13} style={{ color: 'var(--ghp-accent)' }} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Fields Visibility Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'fields' ? null : 'fields')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium ghp-btn"
              >
                <SlidersHorizontal size={13} />
                <span>Fields</span>
                <span className="px-1 rounded text-[10px] ghp-subtle ghp-text-muted tabular-nums">
                  {(activeView.visible_fields || []).length}
                </span>
              </button>

              {openPopover === 'fields' && (
                <div className="absolute right-0 top-full mt-1 w-56 rounded-lg py-1.5 z-40 ghp-overlay">
                  <div className="px-3 py-1 text-[11px] font-semibold ghp-text-muted">
                    Visible fields
                  </div>
                  {[
                    { key: 'assignees', label: 'Assignees' },
                    { key: 'labels', label: 'Labels' },
                    ...fields.map((f) => ({ key: `field:${f.id}`, label: f.name })),
                  ].map((f) => {
                    const checked = (activeView.visible_fields || []).includes(f.key);
                    return (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => handleToggleVisibleField(f.key)}
                        className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-text ghp-row-hover"
                      >
                        <span>{f.label}</span>
                        {checked && <Check size={13} style={{ color: 'var(--ghp-accent)' }} />}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t ghp-border-muted" />
                  <button
                    type="button"
                    onClick={() => {
                      setOpenPopover(null);
                      setSettingsModal({ open: true, tab: 'new-field' });
                    }}
                    className="w-full flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ghp-row-hover"
                    style={{ color: 'var(--ghp-accent)' }}
                  >
                    <Plus size={13} /> New field
                  </button>
                </div>
              )}
            </div>

            {/* Group By Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'group' ? null : 'group')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium ghp-btn"
              >
                <Layers size={13} />
                <span>
                  Group:{' '}
                  {activeView.group_by_field_id
                    ? fields.find((f) => f.id === activeView.group_by_field_id)?.name || 'None'
                    : 'None'}
                </span>
              </button>

              {openPopover === 'group' && (
                <div className="absolute right-0 top-full mt-1 w-48 rounded-lg py-1 z-40 ghp-overlay">
                  {activeView.layout !== 'board' && (
                    <button
                      type="button"
                      onClick={() => {
                        handleUpdateView(activeView.id, { group_by_field_id: null });
                        setOpenPopover(null);
                      }}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-text ghp-row-hover"
                    >
                      <span>No grouping</span>
                      {!activeView.group_by_field_id && (
                        <Check size={13} style={{ color: 'var(--ghp-accent)' }} />
                      )}
                    </button>
                  )}
                  {groupableFields.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => {
                        handleUpdateView(activeView.id, { group_by_field_id: f.id });
                        setOpenPopover(null);
                      }}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-text ghp-row-hover"
                    >
                      <span>{f.name}</span>
                      {activeView.group_by_field_id === f.id && (
                        <Check size={13} style={{ color: 'var(--ghp-accent)' }} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sort Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenPopover(openPopover === 'sort' ? null : 'sort')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium ghp-btn"
              >
                <ArrowUpDown size={13} />
                <span>Sort</span>
              </button>

              {openPopover === 'sort' && (
                <div className="absolute right-0 top-full mt-1 w-52 rounded-lg py-1 z-40 ghp-overlay">
                  <div className="px-3 py-1 flex items-center justify-between border-b ghp-border-muted">
                    <span className="text-[11px] font-semibold ghp-text-muted">Sort by</span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => handleUpdateView(activeView.id, { sort_direction: 'asc' })}
                        className="px-1.5 py-0.5 rounded text-[10px]"
                        style={{
                          backgroundColor:
                            activeView.sort_direction !== 'desc' ? 'var(--ghp-selected)' : 'transparent',
                          color:
                            activeView.sort_direction !== 'desc' ? 'var(--ghp-accent)' : 'var(--ghp-fg-muted)',
                        }}
                      >
                        Asc
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateView(activeView.id, { sort_direction: 'desc' })}
                        className="px-1.5 py-0.5 rounded text-[10px]"
                        style={{
                          backgroundColor:
                            activeView.sort_direction === 'desc' ? 'var(--ghp-selected)' : 'transparent',
                          color:
                            activeView.sort_direction === 'desc' ? 'var(--ghp-accent)' : 'var(--ghp-fg-muted)',
                        }}
                      >
                        Desc
                      </button>
                    </div>
                  </div>
                  {[
                    { key: null, label: 'Manual order' },
                    { key: 'title', label: 'Title' },
                    { key: 'item_number', label: 'Item number' },
                    { key: 'created_at', label: 'Created date' },
                    ...fields.map((f) => ({ key: `field:${f.id}`, label: f.name })),
                  ].map((opt) => (
                    <button
                      key={opt.key || 'manual'}
                      type="button"
                      onClick={() => {
                        handleUpdateView(activeView.id, { sort_field: opt.key });
                        setOpenPopover(null);
                      }}
                      className="w-full flex items-center justify-between px-3 py-1.5 text-xs ghp-text ghp-row-hover"
                    >
                      <span>{opt.label}</span>
                      {(activeView.sort_field || null) === opt.key && (
                        <Check size={13} style={{ color: 'var(--ghp-accent)' }} />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4. Active View Canvas */}
      {activeView && activeView.layout === 'table' && (
        <TableView
          items={displayedItems}
          fields={fields}
          view={activeView}
          onSelectItem={(item) => setSelectedItemId(item.id)}
          onCreateItem={handleCreateItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onDuplicateItem={handleDuplicateItem}
          onOpenNewField={() => setSettingsModal({ open: true, tab: 'new-field' })}
        />
      )}

      {activeView && activeView.layout === 'board' && (
        <BoardView
          items={displayedItems}
          fields={fields}
          view={activeView}
          onSelectItem={(item) => setSelectedItemId(item.id)}
          onCreateItem={handleCreateItem}
          onUpdateItem={handleUpdateItem}
          onDeleteItem={handleDeleteItem}
          onDuplicateItem={handleDuplicateItem}
          onAddColumnOption={handleAddColumnOption}
          onOpenFieldSettings={(fieldId) =>
            setSettingsModal({ open: true, tab: 'fields', fieldId })
          }
        />
      )}

      {activeView && activeView.layout === 'roadmap' && (
        <RoadmapView
          items={displayedItems}
          fields={fields}
          view={activeView}
          onSelectItem={(item) => setSelectedItemId(item.id)}
          onCreateItem={handleCreateItem}
          onUpdateItem={handleUpdateItem}
          onUpdateView={(patch) => handleUpdateView(activeView.id, patch)}
        />
      )}

      {/* 5. Side Panel Drawer & Modals */}
      <ItemDetailDrawer
        projectId={project.id}
        item={selectedItem}
        fields={fields}
        allItems={items}
        onClose={() => setSelectedItemId(null)}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
        onCommentCountChange={(itemId, delta) => {
          setItems((prev) =>
            prev.map((i) =>
              i.id === itemId
                ? { ...i, comment_count: Math.max(0, (i.comment_count ?? 0) + delta) }
                : i
            )
          );
        }}
      />

      {settingsModal.open && (
        <FieldSettingsModal
          isOpen={settingsModal.open}
          initialTab={settingsModal.tab}
          initialFieldId={settingsModal.fieldId}
          project={project}
          fields={fields}
          onClose={() => setSettingsModal((prev) => ({ ...prev, open: false }))}
          onUpdateProject={handleUpdateProject}
          onDeleteProject={handleDeleteProject}
          onCreateField={handleCreateField}
          onUpdateField={handleUpdateField}
          onDeleteField={handleDeleteField}
        />
      )}

      <InsightsModal
        isOpen={insightsOpen}
        projectTitle={project.title}
        fields={fields}
        items={items}
        onClose={() => setInsightsOpen(false)}
      />

      <ReadmeDrawer
        isOpen={readmeOpen}
        project={project}
        itemCount={items.length}
        onClose={() => setReadmeOpen(false)}
        onSave={handleUpdateProject}
      />

      <ConfirmDeleteModal
        isOpen={confirmDeleteProject}
        title="Delete project"
        message={`Delete project "${project.title}" and all its tasks, views, and custom fields permanently?`}
        confirmLabel="Delete project"
        isLoading={deletingProject}
        error={deleteProjectError}
        onClose={() => setConfirmDeleteProject(false)}
        onConfirm={handleConfirmDeleteProject}
      />
    </div>
  );
}
