'use client';

import React from 'react';
import {
  CircleDot,
  CheckCircle2,
  CircleDashed,
  GitPullRequest,
  GitMerge,
} from 'lucide-react';
import type { PMColor, PMFieldOption, PMItemState, PMItemType, PMLabel } from '@/lib/types';
import { getAvatarColor, getInitials, getLabelContrastColor, getOptionColorStyles } from '../utils';

export function ItemStatusIcon({
  type,
  state,
  size = 15,
}: {
  type: PMItemType;
  state: PMItemState;
  size?: number;
}) {
  if (type === 'draft') {
    if (state === 'closed') {
      return <CheckCircle2 size={size} style={{ color: 'var(--ghp-done)' }} className="shrink-0" />;
    }
    return <CircleDashed size={size} style={{ color: 'var(--ghp-draft)' }} className="shrink-0" />;
  }
  if (type === 'pr') {
    if (state === 'closed') {
      return <GitMerge size={size} style={{ color: 'var(--ghp-done)' }} className="shrink-0" />;
    }
    return <GitPullRequest size={size} style={{ color: 'var(--ghp-open)' }} className="shrink-0" />;
  }
  if (state === 'closed') {
    return <CheckCircle2 size={size} style={{ color: 'var(--ghp-done)' }} className="shrink-0" />;
  }
  return <CircleDot size={size} style={{ color: 'var(--ghp-open)' }} className="shrink-0" />;
}

export function ColorDot({ color, size = 10, hollow = false }: { color?: PMColor; size?: number; hollow?: boolean }) {
  const styles = getOptionColorStyles(color);
  if (hollow) {
    return (
      <span
        className="inline-block rounded-full shrink-0"
        style={{
          width: size,
          height: size,
          border: `2px solid ${styles.dot}`,
          backgroundColor: styles.bg,
        }}
      />
    );
  }
  return (
    <span
      className="inline-block rounded-full shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: styles.dot,
      }}
    />
  );
}

export function OptionPill({
  option,
  compact = false,
}: {
  option: PMFieldOption;
  compact?: boolean;
}) {
  const styles = getOptionColorStyles(option.color);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium leading-none whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        backgroundColor: styles.bg,
        border: `1px solid ${styles.border}`,
        color: styles.fg,
      }}
    >
      <span
        className="rounded-full shrink-0"
        style={{ width: compact ? 6 : 7, height: compact ? 6 : 7, backgroundColor: styles.dot }}
      />
      <span>{option.name}</span>
    </span>
  );
}

export function LabelPill({
  label,
  compact = false,
  onRemove,
}: {
  label: PMLabel;
  compact?: boolean;
  onRemove?: () => void;
}) {
  const textColor = getLabelContrastColor(label.color);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-medium leading-none whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        backgroundColor: label.color,
        color: textColor,
      }}
    >
      <span>{label.name}</span>
      {onRemove && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 hover:opacity-75"
          aria-label={`Remove label ${label.name}`}
        >
          ×
        </button>
      )}
    </span>
  );
}

export function AssigneeStack({ assignees, max = 3 }: { assignees: string[]; max?: number }) {
  if (!assignees || assignees.length === 0) return null;
  const shown = assignees.slice(0, max);
  const extra = assignees.length - max;

  return (
    <div className="flex items-center -space-x-1.5">
      {shown.map((name) => (
        <span
          key={name}
          title={name}
          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-bold text-white ring-2"
          style={{
            backgroundColor: getAvatarColor(name),
            borderColor: 'var(--ghp-canvas)',
          }}
        >
          {getInitials(name)}
        </span>
      ))}
      {extra > 0 && (
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-semibold ring-2 ghp-subtle ghp-text-muted"
          style={{ borderColor: 'var(--ghp-canvas)' }}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
