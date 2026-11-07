// Canonical sync rules. scripts/build-web-sync.js generates the website copy.
import { bookmarkKey, preserveBookmarkChange } from './trackerPreservation';
export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type Doc = { [key: string]: Json };
export type Op =
  | { kind: 'field'; path: string[]; before?: Json; value?: Json; remove?: boolean }
  | { kind: 'increment'; path: string[]; delta: number }
  | { kind: 'member'; path: string[]; value: string; remove: boolean }
  | { kind: 'entity'; path: string[]; key: string; before?: Doc; value?: Doc; changes?: Op[]; remove?: boolean };
export type Mutation = { id: string; operations: Op[] };
export type Journal = { protocol: 2; pending: Mutation[]; recoverySnapshot?: Doc; localVersion: number };
export class SyncConflict extends Error { constructor(message: string) { super(message); this.name = 'SyncConflict'; } }
export const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));
const object = (v: unknown): v is Doc => v !== null && typeof v === 'object' && !Array.isArray(v);
const same = (a: unknown, b: unknown): boolean => {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => same(v, b[i]));
  if (object(a) && object(b)) { const keys = Object.keys(a); return keys.length === Object.keys(b).length && keys.every(k => Object.hasOwn(b, k) && same(a[k], b[k])); }
  return false;
};
const collections = new Set(['habits', 'tasbeeh', 'tasbeehHistory', 'learnNotes']);
const sets = new Set(['savedDuas', 'tasbeehNameExclusions', 'quran.bookmarks']);
function safe(path: string[]) {
  if (!path.length || path.some(k => ['__proto__', 'prototype', 'constructor', '_syncMeta'].includes(k))) throw new Error('Invalid tracker path');
}
function identity(path: string[], record: Doc) { return path[0] === 'tasbeehHistory' ? JSON.stringify([record.id, record.date]) : String(record.id); }
function mapRecords(path: string[], values: Json[]): Map<string, Doc> {
  const map = new Map<string, Doc>();
  for (const value of values) {
    if (!object(value) || typeof value.id !== 'string' || !value.id || (path[0] === 'tasbeehHistory' && typeof value.date !== 'string')) throw new SyncConflict('A saved collection contains records without stable IDs. Export/review it before syncing.');
    const key = identity(path, value); if (map.has(key)) throw new SyncConflict('Duplicate record IDs require review before syncing.'); map.set(key, value);
  }
  return map;
}
export function changes(before: Doc, after: Doc, path: string[] = [], counterEntity = false): Op[] {
  if (!path.length) after = preserveBookmarkChange(before, after) as Doc;
  const result: Op[] = [];
  for (const key of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (!path.length && key === '_syncMeta') continue;
    const p = [...path, key]; safe(p); const a = before[key], b = after[key];
    if (same(a, b)) continue;
    if (Array.isArray(b) && (Array.isArray(a) || a === undefined) && sets.has(p.join('.'))) {
      const av = a === undefined ? [] : a as Json[];
      const legacyBookmarks = p.join('.') === 'quran.bookmarks' && (new Set(av).size !== av.length || av.some(v => bookmarkKey(v) !== v));
      if (legacyBookmarks || ![...av, ...b].every(v => typeof v === 'string')) {
        if (p.join('.') === 'quran.bookmarks' && b.every(v => typeof v === 'string')) {
          // Legacy object/scalar variants are archived by the root compatibility
          // helper. Existing field CAS protects the one-time list conversion.
          result.push({kind:'field',path:p,...(a === undefined ? {} : {before:a}),value:b});
          continue;
        }
        throw new SyncConflict('Invalid saved-item collection.');
      }
      for (const value of new Set([...av, ...b] as string[])) if (av.includes(value) !== b.includes(value)) result.push({ kind: 'member', path: p, value, remove: !b.includes(value) });
    } else if (p.length === 1 && collections.has(key) && Array.isArray(b) && (Array.isArray(a) || a === undefined)) {
      const old = mapRecords(p, a as Json[] ?? []), next = mapRecords(p, b);
      for (const id of new Set([...old.keys(), ...next.keys()])) {
        const x = old.get(id), y = next.get(id); if (same(x, y)) continue;
        if (!x) {
          if ((key === 'tasbeeh' || key === 'tasbeehHistory') && typeof y!.count === 'number') {
            const initial = { ...y!, count: 0 };
            result.push({ kind: 'entity', path: p, key: id, value: initial });
            if (y!.count !== 0) result.push({ kind: 'entity', path: p, key: id, before: initial, changes: [{ kind: 'increment', path: ['count'], delta: y!.count }] });
          } else result.push({ kind: 'entity', path: p, key: id, value: y });
        }
        else if (!y) result.push({ kind: 'entity', path: p, key: id, before: x, remove: true });
        else result.push({ kind: 'entity', path: p, key: id, before: x, changes: changes(x, y, [], key === 'tasbeeh' || key === 'tasbeehHistory') });
      }
    } else if ((p[0] === 'adhkarCounts' && p.length === 3 || counterEntity && p.length === 1 && key === 'count') && typeof b === 'number' && (typeof a === 'number' || a === undefined)) {
      result.push({ kind: 'increment', path: p, delta: b - (a as number ?? 0) });
    } else if (object(b) && (object(a) || a === undefined) && !['quran.progress', 'profile.location'].includes(p.join('.'))) {
      result.push(...changes(object(a) ? a : {}, b, p));
    } else result.push({ kind: 'field', path: p, ...(a === undefined ? {} : { before: a }), ...(b === undefined ? { remove: true } : { value: b }) });
  }
  return result;
}
export function apply(base: Doc, operations: Op[]): Doc {
  const root = clone(base);
  for (const op of operations) {
    safe(op.path); let parent = root;
    for (const part of op.path.slice(0, -1)) {
      if (parent[part] === undefined) parent[part] = {};
      if (!object(parent[part])) throw new SyncConflict('A changed parent field requires review.');
      parent = parent[part] as Doc;
    }
    const key = op.path[op.path.length - 1], current = parent[key];
    if (op.kind === 'field') {
      if (same(current, op.remove ? undefined : op.value)) continue;
      if (!same(current, op.before)) throw new SyncConflict(`Conflicting edit at ${op.path.join('.')}; your local changes remain saved.`);
      if (op.remove) delete parent[key]; else parent[key] = clone(op.value!);
    } else if (op.kind === 'increment') {
      if (current !== undefined && typeof current !== 'number' || !Number.isSafeInteger(op.delta)) throw new SyncConflict('Invalid counter update.');
      const value = (current as number ?? 0) + op.delta;
      if (!Number.isSafeInteger(value) || value < 0) throw new SyncConflict('Counter conflict; no count was discarded.'); parent[key] = value;
    } else if (op.kind === 'member') {
      if (current !== undefined && !Array.isArray(current)) throw new SyncConflict('Saved-item collection changed type.');
      const list = (current ?? []) as Json[];
      parent[key] = op.remove ? list.filter(v => v !== op.value) : list.includes(op.value) ? list : [...list, op.value];
    } else {
      if (current !== undefined && !Array.isArray(current)) throw new SyncConflict('Record collection changed type.');
      const list = (current ?? []) as Json[]; const indexed = mapRecords(op.path, list); const record = indexed.get(op.key);
      if (op.remove) {
        if (record && !same(record, op.before)) throw new SyncConflict('A record changed before deletion; your deletion remains pending.');
        parent[key] = list.filter(v => identity(op.path, v as Doc) !== op.key);
      } else if (op.changes) {
        if (!record) throw new SyncConflict('A record was removed on another device; your edits remain pending.');
        parent[key] = list.map(v => identity(op.path, v as Doc) === op.key ? apply(v as Doc, op.changes!) : v);
      } else if (!record) parent[key] = [...list, clone(op.value!)];
      else if (!same(record, op.value) && !((op.path[0] === 'tasbeeh' || op.path[0] === 'tasbeehHistory') && op.value?.count === 0 && same({ ...record, count: 0 }, op.value))) throw new SyncConflict('Two records share an ID; neither was overwritten.');
    }
  }
  return root;
}
// Corrupt persisted journals must never be mistaken for an empty outbox.
export function validateJournal(value: unknown): asserts value is Journal {
  const journal = value as Journal;
  const invalid = () => { throw new Error('Saved sync changes need recovery. Storage has not been cleared.'); };
  if (!journal || journal.protocol !== 2 || !Number.isSafeInteger(journal.localVersion) || journal.localVersion < 0 || !Array.isArray(journal.pending)) return invalid();
  const ids = new Set<string>();
  const check = (ops: Op[]) => {
    if (!Array.isArray(ops)) return invalid();
    for (const op of ops) {
      if (!op || !['field','increment','member','entity'].includes(op.kind) || !Array.isArray(op.path) || !op.path.every(k => typeof k === 'string')) return invalid();
      safe(op.path);
      if (op.kind === 'increment' && !Number.isSafeInteger(op.delta)) return invalid();
      if (op.kind === 'member' && (typeof op.value !== 'string' || typeof op.remove !== 'boolean')) return invalid();
      if (op.kind === 'entity') {
        if (typeof op.key !== 'string' || !op.key || (!op.remove && !op.changes && !object(op.value))) return invalid();
        if (op.changes) check(op.changes);
      }
      if (op.kind === 'field' && !op.remove && !Object.hasOwn(op, 'value')) return invalid();
    }
  };
  for (const item of journal.pending) {
    if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id)) return invalid();
    ids.add(item.id); check(item.operations);
  }
}
export function newJournal(): Journal { return { protocol: 2, pending: [], localVersion: 0 }; }
// IDs are deduplication keys, never authentication tokens. Prefer the platform RNG.
export function mutationId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.floor(Math.random() * 16); return (c === 'x' ? r : (r & 3) | 8).toString(16); });
}
