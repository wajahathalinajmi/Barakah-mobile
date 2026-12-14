export type Habit = { id: string; name: string; category: string; goal?: string; icon?: string };
export type Tasbeeh = { id: string; name: string; count: number };
import { normalizeNotes, preservedBookmarks } from '../services/trackerPreservation';
export type Note = { id: string; title: string; body: string; date: string; createdAt?: string; updatedAt?: string; [key: string]: unknown };
export type TrackerState = {
  habits: Habit[];
  logs: Record<string, Record<string, string>>;
  tasbeeh: Tasbeeh[];
  tasbeehNameExclusions?: string[];
  tasbeehHistory: { id: string; name: string; date: string; count: number; hidden?: boolean }[];
  adhkarCounts: Record<string, Record<string, number>>;
  learnNotes: Note[];
  savedDuaIds: string[];
  quran: {
    mode: 'verse' | 'mushaf';
    page: number;
    lastSurah: number;
    progress?: { surahId: number; surahName: string; ayah: number };
    bookmarks: { surahId: number; surahName: string; ayah: number; text?: string; page?: number }[];
    bookmarkArchive?: { version: 1; records: unknown[]; [key: string]: unknown };
    mushafScript?: 'uthmani' | 'tajweed';
    tajweedEnabled?: boolean;
    readerScale?:number;
    wordFocus?: boolean;
    focus?: { key: string; index: number };
  };
  profile: { hijriAdjustment?: number; displayName?: string; location?: { city: string; country: string; method: number; methodName?: string } };
  // Optional versioned JSON; read/write only through journey/preferences helpers.
  journey?: unknown;
  // Versioned practice JSON is preserved opaquely; use practice helpers for guarded writes.
  practice?: unknown;
  appearance: 'light' | 'dark';
  [key: string]: unknown;
};

export function defaultTrackerState(): TrackerState {
  return {
    habits: [], logs: {},
    tasbeeh: [{ id: 'starter-subhanallah', name: 'SubhanAllah', count: 0 }],
    tasbeehHistory: [], tasbeehNameExclusions: [], adhkarCounts: {}, learnNotes: [], savedDuaIds: [],
    quran: { mode: 'verse', page: 1, lastSurah: 1, bookmarks: [], mushafScript: 'uthmani' },
    profile: {}, appearance: 'dark',
  };
}

export function normalizeTrackerState(input: unknown): TrackerState {
  const defaults = defaultTrackerState();
  if (!input || typeof input !== 'object') return defaults;
  const value = input as Partial<TrackerState>;
  const quran = value.quran && typeof value.quran === 'object' ? value.quran : defaults.quran;
  const savedBookmarks = preservedBookmarks(quran as unknown as Record<string, unknown>);
  const bookmarks = savedBookmarks.objects as TrackerState['quran']['bookmarks'];
  const notes = normalizeNotes(value.learnNotes) as Note[];
  const legacy = input as { savedDuas?: unknown };
  return {
    ...defaults, ...value,
    habits: Array.isArray(value.habits) ? value.habits : defaults.habits,
    logs: value.logs && typeof value.logs === 'object' ? value.logs : {},
    tasbeeh: Array.isArray(value.tasbeeh) ? value.tasbeeh : defaults.tasbeeh,
    tasbeehHistory: Array.isArray(value.tasbeehHistory) ? value.tasbeehHistory : [],
    tasbeehNameExclusions: Array.isArray(value.tasbeehNameExclusions) ? value.tasbeehNameExclusions.filter((item): item is string => typeof item === 'string') : [],
    adhkarCounts: value.adhkarCounts && typeof value.adhkarCounts === 'object' ? value.adhkarCounts : {},
    learnNotes: notes,
    savedDuaIds: Array.isArray(value.savedDuaIds) ? value.savedDuaIds : Array.isArray(legacy.savedDuas) ? legacy.savedDuas.filter((item): item is string => typeof item === 'string') : [],
    quran: { ...defaults.quran, ...quran, bookmarks, ...(savedBookmarks.archive ? { bookmarkArchive: savedBookmarks.archive as TrackerState['quran']['bookmarkArchive'] } : {}) },
    profile: value.profile && typeof value.profile === 'object' ? value.profile : {},
    appearance: value.appearance === 'light' ? 'light' : 'dark',
  };
}
