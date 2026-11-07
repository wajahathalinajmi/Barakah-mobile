// Shared client compatibility helpers. Never rewrite journals or invent record IDs.
type RecordValue = Record<string, unknown>;
const record = (v: unknown): v is RecordValue => !!v && typeof v === 'object' && !Array.isArray(v);
export class PreservationConflict extends Error {
  constructor(message: string) { super(message); this.name = 'PreservationConflict'; }
}
export function noteIdentityIssue(notes: unknown): string | undefined {
  if (notes === undefined) return;
  if (!Array.isArray(notes)) return 'Saved notes have an unsupported format. Original records need review; storage has not been cleared.';
  const seen = new Set<string>();
  for (const note of notes) {
    if (!record(note) || typeof note.id !== 'string' || !note.id.trim()) return 'Saved notes without stable IDs need explicit recovery before editing or syncing. Original records are retained; do not clear storage.';
    if (seen.has(note.id)) return 'Duplicate note IDs need explicit recovery before editing or syncing. Neither note has been merged or deleted.';
    seen.add(note.id);
  }
}
export function assertNoteIdentities(notes: unknown): void {
  const issue = noteIdentityIssue(notes); if (issue) throw new PreservationConflict(issue);
}
export function validNoteDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
export function normalizeNotes(notes: unknown): RecordValue[] {
  if (notes === undefined) return [];
  if (!Array.isArray(notes) || notes.some(n => !record(n))) throw new PreservationConflict('Unsupported saved note records need recovery. Original storage has not been changed.');
  return notes.map(note => {
    const row = note as RecordValue;
    // Explicit original days are authoritative. Never replace an invalid supplied
    // day either: preserve it for review. Derive missing days from source calendar
    // text, not machine timezone or updatedAt; missing evidence stays missing.
    if (Object.hasOwn(row, 'date')) return { ...row };
    const created = typeof row.createdAt === 'string' ? row.createdAt.slice(0, 10) : undefined;
    return validNoteDay(created) ? { ...row, date: created } : { ...row };
  });
}
export function assertNotePreservation(before: unknown, next: unknown): void {
  if (!Array.isArray(before) || !Array.isArray(next)) return;
  const missing = (old: unknown, value: unknown): boolean => record(old) && (!record(value) || Object.keys(old).some(key => !Object.hasOwn(value, key) || missing(old[key], value[key])));
  for (const old of before) {
    if (!record(old)) continue;
    const current = next.find(n => record(n) && n.id === old.id);
    // Explicit whole-note deletion keeps the existing entity conflict contract.
    if (!record(current)) continue;
    if (validNoteDay(old.date) && current.date !== old.date) throw new PreservationConflict('A pending note date change needs explicit recovery. The original day and queued mutation are retained.');
    for (const key of Object.keys(old)) {
      if (['id','title','body','date','createdAt','updatedAt'].includes(key)) continue;
      if (!Object.hasOwn(current, key) || missing(old[key], current[key])) throw new PreservationConflict('A pending note metadata removal needs explicit recovery. Original metadata and queued mutations are retained.');
    }
  }
}
export function bookmarkKey(value: unknown): string | undefined {
  let surah: number, ayah: number;
  if (typeof value === 'string') {
    const match = /^(\d+):(\d+)$/.exec(value); if (!match) return;
    surah = Number(match[1]); ayah = Number(match[2]);
  } else if (record(value)) { surah = value.surahId as number; ayah = value.ayah as number; }
  else return;
  if (Number.isInteger(surah) && surah >= 1 && surah <= 114 && Number.isInteger(ayah) && ayah >= 1 && ayah <= 286) return `${surah}:${ayah}`;
}
const stable = (value: unknown): string => JSON.stringify(value, (_key, item) => record(item) ? Object.fromEntries(Object.keys(item).sort().map(key => [key, item[key]])) : item);
export function preservedBookmarks(quran: RecordValue): { keys: string[]; archive?: RecordValue; objects: RecordValue[] } {
  const previous = quran.bookmarkArchive;
  if (previous !== undefined && (!record(previous) || previous.version !== 1 || !Array.isArray(previous.records))) throw new PreservationConflict('Unsupported bookmark archive version needs review. It has not been replaced.');
  const entries = quran.bookmarks === undefined ? [] : Array.isArray(quran.bookmarks) ? quran.bookmarks : [quran.bookmarks];
  const originals: unknown[] = record(previous) ? [...previous.records as unknown[]] : [];
  const known = new Set(originals.map(stable));
  for (const entry of entries) {
    const canonical = bookmarkKey(entry);
    const displayOnly = record(entry) && Object.keys(entry).every(key => ['surahId','ayah','surahName'].includes(key)) && entry.surahName === `Surah ${entry.surahId}`;
    if (canonical && (entry === canonical || displayOnly)) continue;
    const key = stable(entry); if (!known.has(key)) { originals.push(entry); known.add(key); }
  }
  const keys = [...new Set(entries.map(bookmarkKey).filter((key): key is string => !!key))];
  const objects = keys.map(key => {
    const [surahId, ayah] = key.split(':').map(Number);
    const metadata = originals.filter(entry => record(entry) && bookmarkKey(entry) === key).reduce<RecordValue>((out, entry) => ({ ...out, ...entry as RecordValue }), {});
    return { surahName: `Surah ${surahId}`, ...metadata, surahId, ayah };
  });
  // Original variants remain recoverable even after intentional unbookmarking.
  // Archive entries never become active by themselves.
  return { keys, objects, ...(originals.length || previous !== undefined ? { archive: { ...previous as RecordValue, version: 1, records: originals } } : {}) };
}
export function sharedBookmarkQuran(quran: RecordValue): RecordValue {
  const result = preservedBookmarks(quran);
  return { ...quran, bookmarks: result.keys, ...(result.archive ? { bookmarkArchive: result.archive } : {}) };
}
export function preserveBookmarkChange(before: RecordValue, next: RecordValue): RecordValue {
  const q = next.quran;
  if (!record(q) || !Object.hasOwn(q, 'bookmarks')) return next;
  const old = record(before.quran) ? preservedBookmarks(before.quran) : undefined;
  const current = preservedBookmarks(q);
  const archive = old?.archive || current.archive ? {
    ...old?.archive, ...current.archive, version: 1,
    records: [...(old?.archive?.records as unknown[] ?? []), ...(current.archive?.records as unknown[] ?? [])]
      .filter((value, index, all) => all.findIndex(other => stable(other) === stable(value)) === index),
  } : undefined;
  return { ...next, quran: { ...q, bookmarks: current.keys, ...(archive ? { bookmarkArchive: archive } : {}) } };
}
