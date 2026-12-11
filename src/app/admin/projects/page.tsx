'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Table2,
  Columns3,
  GanttChart,
  Rocket,
  Bug,
  Users,
  MoreHorizontal,
  Archive,
  RotateCcw,
  Trash2,
  Lock,
  CheckCircle2,
  FolderKanban,
  ArrowUpDown,
  Menu,
  Sun,
  Moon,
  Monitor,
} from 'lucide-react';
import { projectApi } from '@/lib/api';
import type { PMProject, PMProjectTemplate } from '@/lib/types';
import { useTheme } from '@/context/ThemeContext';
import { useSidebar } from '@/context/SidebarContext';
import CreateProjectModal from './components/CreateProjectModal';
import DisplayEndpointModal from './components/DisplayEndpointModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import { formatRelativeTime } from './utils';
import './ghp.css';

function ProjectIcon({ icon }: { icon: string }) {
  switch (icon) {
    case 'board':
      return <Columns3 size={18} />;
    case 'roadmap':
      return <GanttChart size={18} />;
    case 'rocket':
      return <Rocket size={18} />;
    case 'bug':
      return <Bug size={18} />;
    case 'sprint':
      return <Users size={18} />;
    default:
      return <Table2 size={18} />;
  }
}

export default function AdminProjectsPage() {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { toggleSidebar } = useSidebar();

  const [projects, setProjects] = useState<PMProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'open' | 'closed'>('open');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'updated' | 'newest' | 'name'>('updated');
  const [createOpen, setCreateOpen] = useState(false);
  const [displayModalOpen, setDisplayModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PMProject | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [openMenu, setOpenMenu] = useState<{
    project: PMProject;
    top: number;
    left: number;
  } | null>(null);

  const loadProjects = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await projectApi.getAll();
      setProjects(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const closeOnScroll = () => setOpenMenu(null);
    window.addEventListener('scroll', closeOnScroll, true);
    return () => {
      window.removeEventListener('scroll', closeOnScroll, true);
    };
  }, [openMenu]);

  const openCount = useMemo(
    () => projects.filter((p) => p.status === 'open').length,
    [projects]
  );
  const closedCount = useMemo(
    () => projects.filter((p) => p.status === 'closed').length,
    [projects]
  );

  const filteredProjects = useMemo(() => {
    return projects
      .filter((p) => p.status === activeTab)
      .filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          `#${p.id}` === q
        );
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.title.localeCompare(b.title);
        if (sortBy === 'newest')
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
      });
  }, [projects, activeTab, searchQuery, sortBy]);

  const handleCreateProject = async (data: {
    title: string;
    description: string;
    template: PMProjectTemplate;
    seed_sample_items: boolean;
  }) => {
    const detail = await projectApi.create(data);
    router.push(`/admin/projects/${detail.project.id}`);
  };

  const handleToggleStatus = async (project: PMProject) => {
    const nextStatus = project.status === 'open' ? 'closed' : 'open';
    try {
      const updated = await projectApi.update(project.id, { status: nextStatus });
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, status: updated.status } : p))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await projectApi.delete(deleteTarget.id);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete project');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="ghp-root min-h-screen flex flex-col">
      {/* GitHub-style Top Bar */}
      <header className="border-b ghp-border ghp-subtle px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSidebar}
              className="p-2 rounded-md ghp-btn-ghost lg:hidden"
              aria-label="Toggle Sidebar"
            >
              <Menu size={20} />
            </button>
            <div className="w-8 h-8 rounded-md flex items-center justify-center border ghp-border ghp-surface">
              <FolderKanban size={18} style={{ color: 'var(--ghp-fg)' }} />
            </div>
            <div>
              <h1 className="text-lg font-semibold ghp-text leading-tight">Projects</h1>
              <p className="text-xs ghp-text-muted">
                Organize tasks across Table, Board, and Roadmap views
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDisplayModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium ghp-btn"
              title="Screensaver Display & Read-Only JSON API"
            >
              <Monitor size={15} />
              <span className="hidden sm:inline">Display API</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-md ghp-btn"
              title={theme === 'dark' ? 'Switch to GitHub Light' : 'Switch to GitHub Dark'}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-sm font-medium ghp-btn-primary"
            >
              <Plus size={16} />
              <span>New project</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 px-4 md:px-8 py-6">
        <div className="max-w-6xl mx-auto">
          {/* Welcome Banner when empty */}
          {!loading && projects.length === 0 && !error && (
            <div className="rounded-xl border ghp-border ghp-subtle p-10 text-center mb-6">
              <div className="w-12 h-12 rounded-full border ghp-border ghp-surface flex items-center justify-center mx-auto mb-4">
                <FolderKanban size={24} style={{ color: 'var(--ghp-accent)' }} />
              </div>
              <h2 className="text-xl font-semibold ghp-text mb-2">
                Welcome to Projects
              </h2>
              <p className="text-sm ghp-text-muted max-w-md mx-auto mb-5">
                Built like GitHub Projects — plan and track your personal work with customizable
                Tables, drag-and-drop Kanban Boards, interactive Roadmaps, custom fields, and filters.
              </p>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium ghp-btn-primary"
              >
                <Plus size={16} />
                <span>Create your first project</span>
              </button>
            </div>
          )}

          {error && (
            <div
              className="mb-4 px-4 py-3 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--ghp-danger-subtle)',
                borderColor: 'var(--ghp-danger)',
                color: 'var(--ghp-danger)',
              }}
            >
              {error}
            </div>
          )}

          {/* Filter & Search Bar */}
          {(projects.length > 0 || loading) && (
            <>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-4">
                <div className="relative flex-1">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 ghp-text-muted pointer-events-none"
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter projects by name, description, or #number..."
                    className="w-full pl-9 pr-3 py-1.5 text-sm rounded-md ghp-input"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs ghp-btn">
                    <ArrowUpDown size={13} className="ghp-text-muted" />
                    <span className="ghp-text-muted">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as 'updated' | 'newest' | 'name')}
                      className="ghp-input-bare text-xs font-medium cursor-pointer"
                    >
                      <option value="updated">Recently updated</option>
                      <option value="newest">Newest</option>
                      <option value="name">Alphabetical</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* GitHub-style Box Container with Open / Closed header */}
              <div className="rounded-lg border ghp-border ghp-surface">
                <div className="flex items-center justify-between px-4 py-2.5 border-b ghp-border ghp-subtle rounded-t-lg">
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setActiveTab('open')}
                      className="inline-flex items-center gap-1.5 text-sm transition-colors"
                      style={{
                        color: activeTab === 'open' ? 'var(--ghp-fg)' : 'var(--ghp-fg-muted)',
                        fontWeight: activeTab === 'open' ? 600 : 400,
                      }}
                    >
                      <FolderKanban size={15} />
                      <span>{openCount} Open</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('closed')}
                      className="inline-flex items-center gap-1.5 text-sm transition-colors"
                      style={{
                        color: activeTab === 'closed' ? 'var(--ghp-fg)' : 'var(--ghp-fg-muted)',
                        fontWeight: activeTab === 'closed' ? 600 : 400,
                      }}
                    >
                      <CheckCircle2 size={15} />
                      <span>{closedCount} Closed</span>
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="p-8 text-center text-sm ghp-text-muted">
                    Loading projects...
                  </div>
                ) : filteredProjects.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-sm font-medium ghp-text mb-1">
                      No {activeTab} projects found
                    </p>
                    <p className="text-xs ghp-text-muted">
                      {searchQuery
                        ? 'Try adjusting your search query.'
                        : activeTab === 'open'
                        ? 'Create a new project to get started.'
                        : 'Closed projects will appear here.'}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y ghp-border-muted">
                    {filteredProjects.map((project) => {
                      const total = project.item_count ?? 0;
                      const done = project.done_item_count ?? 0;
                      const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                      return (
                        <div
                          key={project.id}
                          className="flex items-start sm:items-center justify-between gap-4 px-4 py-3.5 ghp-row-hover transition-colors"
                        >
                          <div className="flex items-start gap-3 min-w-0 flex-1">
                            <div
                              className="mt-0.5 shrink-0"
                              style={{
                                color:
                                  project.status === 'open'
                                    ? 'var(--ghp-fg-muted)'
                                    : 'var(--ghp-done)',
                              }}
                            >
                              <ProjectIcon icon={project.icon} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <Link
                                  href={`/admin/projects/${project.id}`}
                                  className="text-sm font-semibold ghp-text hover:underline truncate"
                                  style={{ color: 'var(--ghp-fg)' }}
                                >
                                  {project.title}
                                </Link>
                                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ghp-border ghp-text-muted font-medium">
                                  <Lock size={10} />
                                  Private
                                </span>
                                {project.status === 'closed' && (
                                  <span
                                    className="text-[11px] px-2 py-0.5 rounded-full font-medium"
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
                              {project.description && (
                                <p className="text-xs ghp-text-muted mt-0.5 line-clamp-1">
                                  {project.description}
                                </p>
                              )}
                              <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] ghp-text-muted">
                                <span>#{project.id}</span>
                                <span>Updated {formatRelativeTime(project.updated_at)}</span>
                                <span>
                                  {total} {total === 1 ? 'item' : 'items'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Progress bar & actions */}
                          <div className="flex items-center gap-4 shrink-0">
                            {total > 0 && (
                              <div className="hidden md:flex items-center gap-2 w-32">
                                <div
                                  className="flex-1 h-2 rounded-full overflow-hidden"
                                  style={{ backgroundColor: 'var(--ghp-border-muted)' }}
                                >
                                  <div
                                    className="h-full rounded-full transition-all"
                                    style={{
                                      width: `${pct}%`,
                                      backgroundColor: 'var(--ghp-done)',
                                    }}
                                  />
                                </div>
                                <span className="text-[11px] ghp-text-muted tabular-nums w-8 text-right">
                                  {pct}%
                                </span>
                              </div>
                            )}

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteError('');
                                  setDeleteTarget(project);
                                }}
                                className="p-1.5 rounded-md ghp-btn-ghost"
                                style={{ color: 'var(--ghp-danger)' }}
                                title="Delete project"
                                aria-label="Delete project"
                              >
                                <Trash2 size={15} />
                              </button>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (openMenu?.project.id === project.id) {
                                    setOpenMenu(null);
                                    return;
                                  }
                                  const rect = e.currentTarget.getBoundingClientRect();
                                  const menuH = 128;
                                  const openUp = rect.bottom + menuH > window.innerHeight - 12;
                                  setOpenMenu({
                                    project,
                                    top: openUp ? rect.top - menuH - 4 : rect.bottom + 4,
                                    left: Math.max(8, rect.right - 176),
                                  });
                                }}
                                className="p-1.5 rounded-md ghp-btn-ghost"
                                aria-label="Project options"
                              >
                                <MoreHorizontal size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {openMenu && (
        <>
          <div
            className="fixed inset-0 z-[105]"
            onClick={(e) => {
              e.stopPropagation();
              setOpenMenu(null);
            }}
          />
          <div
            className="fixed w-44 rounded-lg py-1 z-[110] ghp-overlay"
            style={{ top: openMenu.top, left: openMenu.left }}
            onClick={(e) => e.stopPropagation()}
          >
            <Link
              href={`/admin/projects/${openMenu.project.id}`}
              onClick={() => setOpenMenu(null)}
              className="flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover"
            >
              <FolderKanban size={14} />
              Open project
            </Link>
            <button
              type="button"
              onClick={() => {
                const target = openMenu.project;
                setOpenMenu(null);
                handleToggleStatus(target);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-text ghp-row-hover text-left"
            >
              {openMenu.project.status === 'open' ? (
                <>
                  <Archive size={14} />
                  Close project
                </>
              ) : (
                <>
                  <RotateCcw size={14} />
                  Reopen project
                </>
              )}
            </button>
            <div className="my-1 border-t ghp-border-muted" />
            <button
              type="button"
              onClick={() => {
                const target = openMenu.project;
                setOpenMenu(null);
                setDeleteError('');
                setDeleteTarget(target);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-xs ghp-row-hover text-left"
              style={{ color: 'var(--ghp-danger)' }}
            >
              <Trash2 size={14} />
              Delete project
            </button>
          </div>
        </>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(deleteTarget)}
        title="Delete project"
        message={
          deleteTarget
            ? `Delete project "${deleteTarget.title}" and all its tasks, views, and custom fields permanently?`
            : ''
        }
        confirmLabel="Delete project"
        isLoading={deleting}
        error={deleteError}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <CreateProjectModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreate={handleCreateProject}
      />

      <DisplayEndpointModal
        isOpen={displayModalOpen}
        onClose={() => setDisplayModalOpen(false)}
      />
    </div>
  );
}
