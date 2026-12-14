import { Conversation } from '../types/chat';

/**
 * Return the local-time greeting according to the required time windows:
 * - 5:00 AM to 11:59 AM: Good Morning
 * - 12:00 PM to 4:59 PM: Good Afternoon
 * - 5:00 PM to 8:59 PM: Good Evening
 * - 9:00 PM to 4:59 AM: Good Night
 */
export function getGreetingByLocalTime(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return 'Good Morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'Good Afternoon';
  }
  if (hour >= 17 && hour < 21) {
    return 'Good Evening';
  }
  return 'Good Night';
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deriveConversationTitle(firstMessage: string, fallback = 'New Conversation'): string {
  const cleaned = firstMessage.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return fallback;
  }
  if (cleaned.length <= 44) {
    return cleaned;
  }
  return `${cleaned.slice(0, 41).trim()}...`;
}

export interface GroupedConversations {
  label: 'Today' | 'Yesterday' | 'Previous 7 Days' | 'Older';
  items: Conversation[];
}

export function groupConversationsByDate(conversations: Conversation[]): GroupedConversations[] {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const startOfYesterday = startOfToday - oneDayMs;
  const startOf7DaysAgo = startOfToday - 7 * oneDayMs;

  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const previous7Days: Conversation[] = [];
  const older: Conversation[] = [];

  const sorted = [...conversations].sort((a, b) => b.updatedAt - a.updatedAt);

  for (const conv of sorted) {
    const ts = conv.updatedAt || conv.createdAt;
    if (ts >= startOfToday) {
      today.push(conv);
    } else if (ts >= startOfYesterday) {
      yesterday.push(conv);
    } else if (ts >= startOf7DaysAgo) {
      previous7Days.push(conv);
    } else {
      older.push(conv);
    }
  }

  const groups: GroupedConversations[] = [];
  if (today.length > 0) groups.push({ label: 'Today', items: today });
  if (yesterday.length > 0) groups.push({ label: 'Yesterday', items: yesterday });
  if (previous7Days.length > 0) groups.push({ label: 'Previous 7 Days', items: previous7Days });
  if (older.length > 0) groups.push({ label: 'Older', items: older });
  return groups;
}

export function formatModelDisplayName(rawModel: string): string {
  const clean = (rawModel || '').trim();
  if (!clean) {
    return 'Gemini';
  }
  return clean
    .split('-')
    .map((part) => {
      if (/^\d+(\.\d+)?$/.test(part)) return part;
      if (part.toLowerCase() === 'gemini') return 'Gemini';
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(' ');
}

export function formatRelativeDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
