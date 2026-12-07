import type {
  PMColor,
  PMField,
  PMFieldOption,
  PMIterationOption,
  PMItem,
  PMLabel,
} from '@/lib/types';

export const PM_COLORS: PMColor[] = [
  'GRAY',
  'BLUE',
  'GREEN',
  'YELLOW',
  'ORANGE',
  'RED',
  'PINK',
  'PURPLE',
];

export const DEFAULT_LABELS: PMLabel[] = [
  { name: 'bug', color: '#d73a4a' },
  { name: 'enhancement', color: '#a2eeef' },
  { name: 'documentation', color: '#0075ca' },
  { name: 'ui/ux', color: '#7057ff' },
  { name: 'backend', color: '#1d76db' },
  { name: 'frontend', color: '#0e8a16' },
  { name: 'high priority', color: '#b60205' },
  { name: 'question', color: '#d876e3' },
  { name: 'good first issue', color: '#7057ff' },
  { name: 'wontfix', color: '#cfd3d7' },
];

export const LABEL_COLOR_SWATCHES = [
  '#d73a4a',
  '#b60205',
  '#d93f0b',
  '#fbca04',
  '#0e8a16',
  '#006b75',
  '#1d76db',
  '#0075ca',
  '#5319e7',
  '#7057ff',
  '#d876e3',
  '#cfd3d7',
];

export function getOptionColorStyles(color?: PMColor) {
  const c = color || 'GRAY';
  return {
    dot: `var(--ghp-c-${c}-dot)`,
    bg: `var(--ghp-c-${c}-bg)`,
    border: `var(--ghp-c-${c}-border)`,
    fg: `var(--ghp-c-${c}-fg)`,
  };
}

export function getLabelContrastColor(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '#ffffff';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#1f2328' : '#ffffff';
}

export function getSingleSelectOptions(field: PMField): PMFieldOption[] {
  return (field.options || []) as PMFieldOption[];
}

export function getIterationOptions(field: PMField): PMIterationOption[] {
  return (field.options || []) as PMIterationOption[];
}

export function getOptionById(field: PMField, optionId: string | number | null | undefined): PMFieldOption | undefined {
  if (!optionId) return undefined;
  return getSingleSelectOptions(field).find((o) => o.id === String(optionId));
}

export function getIterationById(field: PMField, iterId: string | number | null | undefined): PMIterationOption | undefined {
  if (!iterId) return undefined;
  return getIterationOptions(field).find((o) => o.id === String(iterId));
}

export function formatIterationRange(iter: PMIterationOption): string {
  if (!iter.start_date) return '';
  const start = new Date(iter.start_date + 'T00:00:00');
  const end = new Date(start);
  end.setDate(end.getDate() + (iter.duration || 14) - 1);
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(start)} – ${fmt(end)}`;
}

export function formatShortDate(dateStr: string | number | null | undefined): string {
  if (!dateStr) return '';
  const s = String(dateStr);
  const d = new Date(s.includes('T') ? s : s + 'T00:00:00');
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function formatRelativeTime(isoStr: string): string {
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return '';
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getChecklistStats(body?: string): { total: number; checked: number } {
  if (!body) return { total: 0, checked: 0 };
  const matches = body.match(/^\s*[-*]\s+\[([ xX])\]/gm);
  if (!matches) return { total: 0, checked: 0 };
  const checked = matches.filter((m) => /\[[xX]\]/.test(m)).length;
  return { total: matches.length, checked };
}

export function toggleChecklistItem(body: string, checkboxIndex: number): string {
  let idx = 0;
  return body.replace(/^(\s*[-*]\s+\[)([ xX])(\])/gm, (match, prefix, state, suffix) => {
    if (idx++ === checkboxIndex) {
      return `${prefix}${state === ' ' ? 'x' : ' '}${suffix}`;
    }
    return match;
  });
}

// ==========================================
// GitHub Projects Filter Query Parser
// Supports: status:"In Progress" -status:Done label:bug assignee:Admin is:open no:priority free text
// ==========================================
interface FilterToken {
  negated: boolean;
  key: string | null;
  value: string;
}

export function parseFilterQuery(query: string): FilterToken[] {
  if (!query || !query.trim()) return [];
  const tokens: FilterToken[] = [];
  const regex = /(-)?(?:([a-zA-Z0-9_-]+):)?(?:"([^"]*)"|'([^']*)'|(\S+))/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(query)) !== null) {
    const negated = Boolean(match[1]);
    const key = match[2] ? match[2].toLowerCase() : null;
    const value = (match[3] ?? match[4] ?? match[5] ?? '').trim();
    if (!value && !key) continue;
    tokens.push({ negated, key, value });
  }
  return tokens;
}

function getFieldDisplayValue(item: PMItem, field: PMField): string {
  const raw = item.field_values?.[String(field.id)];
  if (raw === undefined || raw === null || raw === '') return '';
  if (field.field_type === 'single_select') {
    return getOptionById(field, raw)?.name || '';
  }
  if (field.field_type === 'iteration') {
    return getIterationById(field, raw)?.title || '';
  }
  return String(raw);
}

export function filterItems(items: PMItem[], query: string, fields: PMField[]): PMItem[] {
  const tokens = parseFilterQuery(query);
  if (tokens.length === 0) return items;

  const fieldByKey = new Map<string, PMField>();
  fields.forEach((f) => {
    const normalized = f.name.toLowerCase().replace(/\s+/g, '-');
    fieldByKey.set(normalized, f);
    fieldByKey.set(f.name.toLowerCase().replace(/\s+/g, ''), f);
    fieldByKey.set(f.name.toLowerCase(), f);
  });

  return items.filter((item) => {
    return tokens.every((token) => {
      const valLower = token.value.toLowerCase();
      let matched = false;

      if (!token.key) {
        // Free text match on title, body, #number
        const numStr = `#${item.item_number}`;
        matched =
          item.title.toLowerCase().includes(valLower) ||
          (item.body || '').toLowerCase().includes(valLower) ||
          numStr === valLower;
      } else if (token.key === 'is') {
        if (valLower === 'open') matched = item.state === 'open';
        else if (valLower === 'closed') matched = item.state === 'closed';
        else if (valLower === 'draft') matched = item.item_type === 'draft';
        else if (valLower === 'issue') matched = item.item_type === 'issue';
        else if (valLower === 'pr') matched = item.item_type === 'pr';
      } else if (token.key === 'label') {
        matched = (item.labels || []).some((l) => l.name.toLowerCase() === valLower || l.name.toLowerCase().includes(valLower));
      } else if (token.key === 'assignee') {
        matched = (item.assignees || []).some((a) => a.toLowerCase().includes(valLower));
      } else if (token.key === 'no') {
        if (valLower === 'assignee' || valLower === 'assignees') {
          matched = !item.assignees || item.assignees.length === 0;
        } else if (valLower === 'label' || valLower === 'labels') {
          matched = !item.labels || item.labels.length === 0;
        } else {
          const field = fieldByKey.get(valLower);
          if (field) {
            matched = !getFieldDisplayValue(item, field);
          }
        }
      } else if (token.key === 'has') {
        if (valLower === 'assignee' || valLower === 'assignees') {
          matched = Boolean(item.assignees && item.assignees.length > 0);
        } else if (valLower === 'label' || valLower === 'labels') {
          matched = Boolean(item.labels && item.labels.length > 0);
        } else {
          const field = fieldByKey.get(valLower);
          if (field) {
            matched = Boolean(getFieldDisplayValue(item, field));
          }
        }
      } else {
        // Match custom/system field by name
        const field = fieldByKey.get(token.key);
        if (field) {
          const display = getFieldDisplayValue(item, field).toLowerCase();
          matched = display === valLower || display.includes(valLower);
        } else {
          matched = false;
        }
      }

      return token.negated ? !matched : matched;
    });
  });
}

export function sortItems(
  items: PMItem[],
  sortField: string | null,
  direction: 'asc' | 'desc',
  fields: PMField[]
): PMItem[] {
  const arr = [...items];
  const dir = direction === 'desc' ? -1 : 1;

  if (!sortField) {
    return arr.sort((a, b) => (a.position - b.position) || (a.id - b.id));
  }

  return arr.sort((a, b) => {
    if (sortField === 'title') {
      return a.title.localeCompare(b.title) * dir;
    }
    if (sortField === 'item_number') {
      return (a.item_number - b.item_number) * dir;
    }
    if (sortField === 'created_at') {
      return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * dir;
    }
    if (sortField === 'updated_at') {
      return (new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()) * dir;
    }
    if (sortField.startsWith('field:')) {
      const fId = parseInt(sortField.replace('field:', ''), 10);
      const field = fields.find((f) => f.id === fId);
      if (!field) return 0;

      const rawA = a.field_values?.[String(fId)];
      const rawB = b.field_values?.[String(fId)];

      // Push empty values to bottom
      const emptyA = rawA === undefined || rawA === null || rawA === '';
      const emptyB = rawB === undefined || rawB === null || rawB === '';
      if (emptyA && emptyB) return 0;
      if (emptyA) return 1;
      if (emptyB) return -1;

      if (field.field_type === 'number') {
        return (Number(rawA) - Number(rawB)) * dir;
      }
      if (field.field_type === 'single_select') {
        const opts = getSingleSelectOptions(field);
        const idxA = opts.findIndex((o) => o.id === String(rawA));
        const idxB = opts.findIndex((o) => o.id === String(rawB));
        return (idxA - idxB) * dir;
      }
      if (field.field_type === 'iteration') {
        const opts = getIterationOptions(field);
        const idxA = opts.findIndex((o) => o.id === String(rawA));
        const idxB = opts.findIndex((o) => o.id === String(rawB));
        return (idxA - idxB) * dir;
      }
      return String(rawA).localeCompare(String(rawB)) * dir;
    }
    return 0;
  });
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarColor(name: string): string {
  const palette = ['#0969da', '#1f883d', '#8250df', '#bf3989', '#bc4c00', '#006b75', '#cf222e'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}
