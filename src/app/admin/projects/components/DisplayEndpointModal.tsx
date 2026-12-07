'use client';

import React, { useState } from 'react';
import { X, Copy, Check, Code2 } from 'lucide-react';

interface DisplayEndpointModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DisplayEndpointModal({ isOpen, onClose }: DisplayEndpointModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const apiUrl = `${origin}/api/projects/display`;

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <div
        className="ghp-overlay w-full max-w-2xl rounded-xl overflow-hidden flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b ghp-border ghp-subtle">
          <div className="flex items-center gap-2">
            <Code2 size={16} style={{ color: 'var(--ghp-accent)' }} />
            <h2 className="text-base font-semibold ghp-text">
              Read-Only Display API Endpoint
            </h2>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded-md ghp-btn-ghost">
            <X size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto ghp-scroll space-y-5 ghp-surface text-sm">
          <p className="text-xs ghp-text-muted leading-relaxed">
            Endpoint <strong>read-only</strong> untuk aplikasi penampil/screensaver eksternal.
            Hanya mendukung <code className="px-1 py-0.5 rounded ghp-subtle">GET</code> (tanpa interaksi/edit),
            sudah mengaktifkan CORS, dan mengembalikan seluruh task yang dikelompokkan ke{' '}
            <strong>todo</strong> (belum dikerjakan), <strong>in_progress</strong>, dan <strong>done</strong>{' '}
            lengkap dengan informasi projectnya.
          </p>

          {/* JSON API URL */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold ghp-text flex items-center gap-1.5">
              <Code2 size={14} className="ghp-text-muted" />
              JSON API Endpoint
            </label>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3 py-2 rounded-md border ghp-border ghp-subtle text-xs font-mono ghp-text overflow-x-auto">
                GET {apiUrl}
              </code>
              <button
                type="button"
                onClick={() => copyText(apiUrl)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium ghp-btn shrink-0"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="text-[11px] ghp-text-muted space-y-0.5 pt-1">
              <div>
                Query opsional:{' '}
                <code className="px-1 rounded ghp-subtle">?project_id=1,2</code> ·{' '}
                <code className="px-1 rounded ghp-subtle">?limit=20</code> ·{' '}
                <code className="px-1 rounded ghp-subtle">?include_closed_projects=true</code>
              </div>
            </div>
          </div>

          {/* Sample JSON Structure */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold ghp-text">Contoh Struktur Response JSON</div>
            <pre className="p-3 rounded-lg border ghp-border ghp-inset text-[11px] font-mono ghp-text overflow-x-auto leading-relaxed">
{`{
  "success": true,
  "generated_at": "2026-12-07T06:15:00.000Z",
  "summary": {
    "total_projects": 2,
    "total_tasks": 8,
    "todo_count": 3,
    "in_progress_count": 2,
    "done_count": 3,
    "completion_rate": 38
  },
  "tasks": {
    "todo": [ { "id": 3, "title": "...", "status": { "name": "Todo", "color": "GREEN" }, "project": { "id": 1, "title": "..." } } ],
    "in_progress": [ ... ],
    "done": [ ... ]
  },
  "projects": [
    { "id": 1, "title": "...", "counts": { "total": 4, "todo": 2, "in_progress": 1, "done": 1, "completion_rate": 25 } }
  ]
}`}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
