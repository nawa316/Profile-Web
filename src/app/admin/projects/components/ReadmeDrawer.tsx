'use client';

import React, { useEffect, useState } from 'react';
import { X, BookOpen, Pencil, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { PMProject } from '@/lib/types';
import { formatRelativeTime } from '../utils';

interface ReadmeDrawerProps {
  isOpen: boolean;
  project: PMProject;
  itemCount: number;
  onClose: () => void;
  onSave: (patch: { description?: string; readme?: string }) => Promise<void>;
}

export default function ReadmeDrawer({
  isOpen,
  project,
  itemCount,
  onClose,
  onSave,
}: ReadmeDrawerProps) {
  const [editing, setEditing] = useState(false);
  const [desc, setDesc] = useState(project.description || '');
  const [readme, setReadme] = useState(project.readme || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDesc(project.description || '');
    setReadme(project.readme || '');
  }, [project.description, project.readme, isOpen]);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave({ description: desc, readme });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[95] flex justify-end bg-black/40" onClick={onClose}>
      <div
        className="ghp-overlay w-full max-w-lg h-full flex flex-col border-l"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b ghp-border ghp-subtle">
          <div className="flex items-center gap-2">
            <BookOpen size={16} className="ghp-text-muted" />
            <h2 className="text-sm font-semibold ghp-text">About this project</h2>
          </div>
          <div className="flex items-center gap-1.5">
            {!editing && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ghp-btn"
              >
                <Pencil size={12} /> Edit
              </button>
            )}
            <button type="button" onClick={onClose} className="p-1 rounded-md ghp-btn-ghost">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto ghp-scroll p-5 space-y-5 ghp-surface">
          {/* Metadata */}
          <div className="flex items-center gap-4 text-xs ghp-text-muted border-b ghp-border-muted pb-3">
            <span>Project #{project.id}</span>
            <span>·</span>
            <span>{itemCount} items</span>
            <span>·</span>
            <span>Updated {formatRelativeTime(project.updated_at)}</span>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold ghp-text mb-1">Short description</label>
                <input
                  type="text"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Short project summary..."
                  className="w-full px-3 py-1.5 text-sm rounded-md ghp-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold ghp-text mb-1">README (Markdown)</label>
                <textarea
                  value={readme}
                  onChange={(e) => setReadme(e.target.value)}
                  rows={14}
                  placeholder="Write project guidelines, workflow, links..."
                  className="w-full px-3 py-2 text-sm rounded-md ghp-input font-mono"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-3 py-1.5 rounded-md text-xs font-medium ghp-btn"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium ghp-btn-primary"
                >
                  <Check size={13} /> {saving ? 'Saving...' : 'Save README'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider ghp-text-muted mb-1">
                  Description
                </div>
                <p className="text-sm ghp-text">
                  {project.description || (
                    <span className="ghp-text-muted italic">No description provided.</span>
                  )}
                </p>
              </div>

              <div className="border-t ghp-border-muted pt-4">
                <div className="text-xs font-semibold uppercase tracking-wider ghp-text-muted mb-2">
                  README
                </div>
                {project.readme ? (
                  <div className="ghp-markdown text-sm ghp-text">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{project.readme}</ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm ghp-text-muted italic">
                    Add a README to document this project&apos;s goals and workflow.
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
