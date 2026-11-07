import { activities, type Activity, type JourneyPreferences, type Practice, type Dismissal } from './types';
import { validWindows } from './timeContext';
export const journeyVersion = 1;
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const safeKey = (v: string) => v !== '__proto__' && v !== 'constructor' && v !== 'prototype';
const practices = activities.filter((a): a is Practice => a !== 'prayer');
export const defaultJourneyPreferences = (): JourneyPreferences => ({ enabled: false, categories: Object.fromEntries(activities.map(a => [a, false])) });
export type JourneyRead = { supported: boolean; preferences: JourneyPreferences; dismissals: readonly Dismissal[] };
export function readJourney(raw: unknown, now: number): JourneyRead {
  const supported = raw === undefined || (object(raw) && raw.version === journeyVersion);
  const defaults = defaultJourneyPreferences();
  if (!supported || !object(raw) || !object(raw.preferences)) return { supported, preferences: defaults, dismissals: [] };
  const p = raw.preferences, categories: Partial<Record<Activity, boolean>> = {};
  for (const a of activities) categories[a] = object(p.categories) && p.categories[a] === true;
  const windows: NonNullable<JourneyPreferences['windows']> = Object.fromEntries(practices.flatMap(a => {
    const v = object(p.windows) ? p.windows[a] : undefined;
    return Array.isArray(v) && v.every(x => object(x) && typeof x.id === 'string' && typeof x.start === 'string' && typeof x.end === 'string') && validWindows(v) ? [[a, v.map(x => ({ id: x.id, start: x.start, end: x.end }))]] : [];
  }));
  const routines = object(p.routines) ? { morning: p.routines.morning === true, evening: p.routines.evening === true, counterIds: Array.isArray(p.routines.counterIds) ? [...new Set(p.routines.counterIds.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length <= 160 && safeKey(x)))].slice(0, 128) : [] } : { morning: false, evening: false, counterIds: [] };
  const linkedHabitIds = Object.fromEntries(practices.flatMap(a => object(p.linkedHabitIds) && typeof p.linkedHabitIds[a] === 'string' && p.linkedHabitIds[a].length <= 160 && safeKey(p.linkedHabitIds[a]) ? [[a, p.linkedHabitIds[a]]] : []));
  const lead = p.prayerLeadMinutes;
  const preferences: JourneyPreferences = { enabled: p.enabled === true, categories, windows, routines, linkedHabitIds, prayerLeadMinutes: typeof lead === 'number' && Number.isInteger(lead) && lead >= 1 && lead <= 60 ? lead : 15 };
  const dismissals = object(raw.dismissals) && Number.isFinite(now) ? Object.entries(raw.dismissals).flatMap(([id,v]) => safeKey(id) && id.startsWith('journey-v1|') && id.length <= 1024 && object(v) && typeof v.expiresAt === 'number' && Number.isFinite(v.expiresAt) && v.expiresAt > now && v.expiresAt <= now + 26 * 3600000 ? [{ recommendationId: id, expiresAt: v.expiresAt }] : []).sort((a,b) => b.expiresAt - a.expiresAt || a.recommendationId.localeCompare(b.recommendationId)).slice(0,128) : [];
  return { supported, preferences, dismissals };
}
function writable(raw: unknown): Record<string, unknown> {
  if (raw === undefined) return { version: journeyVersion, preferences: {}, dismissals: {} };
  if (!object(raw) || raw.version !== journeyVersion) throw new Error('This journey settings version is not supported. Update Barakah before editing it.');
  return raw;
}
// Preserve unknown fields/version data; prune only during an explicit journey write.
export function updateJourneyPreferences(raw: unknown, patch: Partial<JourneyPreferences>, now: number): Record<string, unknown> {
  if (!Number.isFinite(now)) throw new Error('Invalid journey clock');
  const base = writable(raw), previous = object(base.preferences) ? base.preferences : {};
  const next: Record<string, unknown> = { ...previous, ...patch };
  for (const key of ['categories','windows','routines','linkedHabitIds'] as const) if (patch[key]) next[key] = { ...(object(previous[key]) ? previous[key] : {}), ...patch[key] };
  const candidate = { ...base, preferences: next };
  const read = readJourney(candidate, now);
  // Store sparse explicit choices. Materializing defaults would create needless
  // conflicts when two legacy clients first initialize this namespace offline.
  const persisted: Record<string, unknown> = { ...next };
  for (const key of ['enabled','prayerLeadMinutes'] as const) if (Object.hasOwn(next,key)) persisted[key] = read.preferences[key];
  for (const key of ['categories','windows','routines','linkedHabitIds'] as const) {
    if (!object(next[key])) continue;
    const source = next[key] as Record<string, unknown>;
    const normalized = read.preferences[key] as Record<string, unknown> | undefined;
    const known: readonly string[] = key === 'categories' ? activities : key === 'routines' ? ['morning','evening','counterIds'] : practices;
    const value = { ...source };
    for (const field of known) if (Object.hasOwn(source,field)) {
      if (normalized && Object.hasOwn(normalized,field)) value[field] = normalized[field];
      else delete value[field];
    }
    persisted[key] = value;
  }
  return { ...candidate, preferences: persisted, dismissals: Object.fromEntries(read.dismissals.map(d => [d.recommendationId, { expiresAt: d.expiresAt }])) };
}
export function dismissJourney(raw: unknown, dismissal: Dismissal, now: number): Record<string, unknown> {
  const base = writable(raw);
  if (!safeKey(dismissal.recommendationId) || !dismissal.recommendationId.startsWith('journey-v1|') || dismissal.recommendationId.length > 1024 || !Number.isFinite(now) || !Number.isFinite(dismissal.expiresAt) || dismissal.expiresAt <= now || dismissal.expiresAt > now + 26 * 3600000) throw new Error('Invalid recommendation dismissal');
  const candidate = { ...base, dismissals: { ...(object(base.dismissals) ? base.dismissals : {}), [dismissal.recommendationId]: { expiresAt: dismissal.expiresAt } } };
  return { ...candidate, dismissals: Object.fromEntries(readJourney(candidate, now).dismissals.map(d => [d.recommendationId, { expiresAt: d.expiresAt }])) };
}
