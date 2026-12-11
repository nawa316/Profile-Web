'use client';

import React from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface ConfirmDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  isLoading?: boolean;
  error?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  isLoading = false,
  error,
  onClose,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/55 p-4"
      onClick={() => {
        if (!isLoading) onClose();
      }}
    >
      <div
        className="ghp-overlay w-full max-w-md rounded-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b ghp-border ghp-subtle">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} style={{ color: 'var(--ghp-danger)' }} />
            <h3 className="text-sm font-semibold ghp-text">{title}</h3>
          </div>
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="p-1 rounded-md ghp-btn-ghost disabled:opacity-50"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <div className="p-5 ghp-surface space-y-4">
          <p className="text-sm ghp-text-muted leading-relaxed">{message}</p>

          {error && (
            <div
              className="px-3 py-2 rounded-md text-xs border"
              style={{
                backgroundColor: 'var(--ghp-danger-subtle)',
                borderColor: 'var(--ghp-danger)',
                color: 'var(--ghp-danger)',
              }}
            >
              {error}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-md text-xs font-medium ghp-btn disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isLoading}
              onClick={onConfirm}
              className="px-3.5 py-1.5 rounded-md text-xs font-medium text-white disabled:opacity-50"
              style={{ backgroundColor: 'var(--ghp-danger)' }}
            >
              {isLoading ? 'Deleting...' : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
