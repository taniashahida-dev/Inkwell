export const PRESET_CATEGORIES = [
  'General',
  'Django',
  'React',
  'Design',
  'Tutorial',
  'Architecture',
  'Productivity',
] as const;

const AVATAR_BG_COLORS = [
  '#14532D', // forest green
  '#334155', // slate
  '#9A3412', // terracotta
  '#3730A3', // deep indigo
  '#115E59', // deep teal
  '#92400E', // deep amber
  '#7C2D12', // rust
  '#1E3A8A', // navy
];

export function getAvatarColor(seed: string): string {
  const input = (seed || 'author').toLowerCase();
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) % 100000;
  }
  return AVATAR_BG_COLORS[hash % AVATAR_BG_COLORS.length];
}

export function getInitials(name: string): string {
  const trimmed = (name || 'A').trim();
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return trimmed.slice(0, 2).toUpperCase();
}

export function formatDate(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function isPostEdited(createdAt: string, updatedAt: string): boolean {
  const created = new Date(createdAt).getTime();
  const updated = new Date(updatedAt).getTime();
  return Math.abs(updated - created) > 60 * 1000;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function estimateReadingTime(text: string): number {
  const words = countWords(text);
  return Math.max(1, Math.ceil(words / 200));
}

export function getCategoryStyle(category: string): { bg: string; text: string; border: string } {
  const key = (category || 'general').toLowerCase();
  if (key.includes('django')) {
    return { bg: '#ECFDF3', text: '#14532D', border: '#BBF7D0' };
  }
  if (key.includes('react')) {
    return { bg: '#EFF6FF', text: '#1E40AF', border: '#BFDBFE' };
  }
  if (key.includes('design')) {
    return { bg: '#FFF7ED', text: '#9A3412', border: '#FED7AA' };
  }
  if (key.includes('tutorial')) {
    return { bg: '#F0FDFA', text: '#115E59', border: '#99F6E4' };
  }
  if (key.includes('architecture')) {
    return { bg: '#F5F3FF', text: '#5B21B6', border: '#DDD6FE' };
  }
  if (key.includes('productivity')) {
    return { bg: '#FFFBEB', text: '#92400E', border: '#FDE68A' };
  }
  return { bg: '#F2F0EB', text: '#3F3F46', border: '#E5E2DB' };
}
