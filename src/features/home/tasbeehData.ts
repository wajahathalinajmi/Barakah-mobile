import type { TrackerState } from '@/types/tracker';

export type DailyCounter = TrackerState['tasbeehHistory'][number];
const nameKey = (name: string) => name.normalize('NFKC').trim().replace(/\s+/g, ' ').toLocaleLowerCase();
export const cleanDhikrName = (name: string) => name.trim().replace(/\s+/g, ' ').slice(0, 80);

// The existing dated history is the source of truth, including zero-count additions.
// Legacy global counters remain a name library; they never leak into another day.
export function countersForDay(state: TrackerState, date: string): DailyCounter[] {
  return state.tasbeehHistory.filter(row => row.date === date && !row.hidden);
}

export function rememberedDhikrNames(state: TrackerState): string[] {
  const names = new Map<string, string>();
  const excluded = new Set(state.tasbeehNameExclusions ?? []);
  for (const row of [...state.tasbeehHistory.slice().reverse(), ...state.tasbeeh]) {
    const name = cleanDhikrName(row.name);
    if (name && !excluded.has(nameKey(name)) && !names.has(nameKey(name))) names.set(nameKey(name), name);
  }
  return [...names.values()];
}

export function addDailyCounter(state: TrackerState, date: string, rawName: string): 'added' | 'restored' | 'exists' | 'empty' {
  const name = cleanDhikrName(rawName);
  if (!name) return 'empty';
  const key = nameKey(name);
  state.tasbeehNameExclusions = (state.tasbeehNameExclusions ?? []).filter(item => item !== key);
  const existing = state.tasbeehHistory.find(row => row.date === date && nameKey(row.name) === key);
  if (existing) {
    if (!existing.hidden) return 'exists';
    existing.hidden = false;
    return 'restored';
  }
  let catalog = state.tasbeeh.find(row => nameKey(row.name) === key);
  if (!catalog) {
    // Reuse an earlier ID when its old catalog counter was removed in a prior app.
    const historical = state.tasbeehHistory.find(row => nameKey(row.name) === key);
    catalog = { id: historical?.id ?? `tasbeeh-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name: historical?.name ?? name, count: historical ? state.tasbeehHistory.filter(row => row.id === historical.id).reduce((sum, row) => sum + row.count, 0) : 0 };
    state.tasbeeh.push(catalog);
  }
  state.tasbeehHistory.push({ id: catalog.id, name: catalog.name, date, count: 0 });
  return 'added';
}

export function incrementDailyCounter(state: TrackerState, date: string, id: string): void {
  const row = state.tasbeehHistory.find(item => item.date === date && item.id === id && !item.hidden);
  if (!row) return;
  row.count += 1;
  const catalog = state.tasbeeh.find(item => item.id === id);
  if (catalog) catalog.count += 1;
}

export function hideDailyCounter(state: TrackerState, date: string, id: string): void {
  const row = state.tasbeehHistory.find(item => item.date === date && item.id === id);
  if (row) row.hidden = true;
}

// An exclusion keeps preserved history from reintroducing a deleted suggestion.
export function deleteSavedDhikrName(state: TrackerState, name: string): void {
  const key = nameKey(name);
  state.tasbeehNameExclusions = [...new Set([...(state.tasbeehNameExclusions ?? []), key])];
  state.tasbeeh = state.tasbeeh.filter(item => nameKey(item.name) !== key);
}

export function deleteDailyDhikrRecord(state: TrackerState, date: string, id: string): void {
  const removed = state.tasbeehHistory.filter(item => item.date === date && item.id === id);
  state.tasbeehHistory = state.tasbeehHistory.filter(item => item.date !== date || item.id !== id);
  const catalog = state.tasbeeh.find(item => item.id === id);
  if (catalog) catalog.count = Math.max(0, catalog.count - removed.reduce((sum, item) => sum + item.count, 0));
}
