import data from './morning-evening.manifest.json';
import type { CollectionId, Manifest, Review, VariantReview } from './types';
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const nonempty = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const uniqueStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every(nonempty) && new Set(v).size === v.length;
const collectionId = (v: unknown): v is CollectionId => v === 'morning' || v === 'evening';
export const isVariantReview = (v: unknown): v is VariantReview => v === 'unresolved' || v === 'reviewed-none' || v === 'reviewed-groups';
export function isReview(v: unknown): v is Review & Record<string, unknown> {
  if (!object(v) || typeof v.reviewNote !== 'string') return false;
  if (v.review === 'draft') return v.reviewerName === undefined && v.reviewDate === undefined;
  if (v.review !== 'approved' || !nonempty(v.reviewerName) || !nonempty(v.reviewDate) || !/^\d{4}-\d{2}-\d{2}$/.test(v.reviewDate)) return false;
  const date = new Date(v.reviewDate + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === v.reviewDate;
}
function freeze<T>(value: T): T {
  if (value && typeof value === 'object') { for (const child of Object.values(value)) freeze(child); Object.freeze(value); }
  return value;
}
/** Structural review validation is not verification of religious authenticity. */
export function parseManifest(value: unknown): Manifest {
  const fail = (): never => { throw new Error('Invalid practice content manifest; publication is blocked.'); };
  if (!object(value) || value.manifestSchemaVersion !== 1 || !nonempty(value.contentVersion) || !isReview(value) || !isVariantReview(value.variantReview) || !Array.isArray(value.items) || !value.items.length || !Array.isArray(value.collections) || value.collections.length !== 2 || !Array.isArray(value.variantGroups)) return fail();
  const items = value.items;
  const keys = new Set<string>(), orders = new Set<number>(), aliases = new Set<string>();
  for (const item of value.items) {
    if (!object(item) || !isReview(item) || typeof item.itemKey !== 'string' || !/^seen-me-item-\d{4}$/.test(item.itemKey) || keys.has(item.itemKey) || !Number.isSafeInteger(item.sourceRecordOrder) || Number(item.sourceRecordOrder) < 1 || orders.has(Number(item.sourceRecordOrder)) || item.contentVersion !== value.contentVersion || typeof item.sourceDigest !== 'string' || !/^[a-f0-9]{64}$/.test(item.sourceDigest) || !uniqueStrings(item.collections) || !item.collections.length || !item.collections.every(collectionId) || !object(item.legacyAliases) || !(item.variantGroup === null || nonempty(item.variantGroup)) || !(item.sourceReference === undefined || typeof item.sourceReference === 'string')) return fail();
    keys.add(item.itemKey); orders.add(Number(item.sourceRecordOrder));
    if (Object.keys(item.legacyAliases).length !== item.collections.length) return fail();
    for (const c of item.collections) {
      const alias = item.legacyAliases[c];
      if (alias !== `${c}-${item.sourceRecordOrder}` || aliases.has(String(alias))) return fail();
      aliases.add(String(alias));
    }
  }
  const collections = new Set<string>();
  for (const c of value.collections) {
    if (!object(c) || !isReview(c) || !collectionId(c.collectionId) || collections.has(c.collectionId) || c.contentVersion !== value.contentVersion || !isVariantReview(c.variantReview) || !uniqueStrings(c.itemKeys) || !c.itemKeys.length || !c.itemKeys.every(k => keys.has(k))) return fail();
    collections.add(c.collectionId);
    const members = value.items.filter(i => i.collections.includes(c.collectionId)).map(i => i.itemKey);
    if (JSON.stringify(c.itemKeys) !== JSON.stringify(members)) return fail();
  }
  const groups = new Set<string>();
  for (const g of value.variantGroups) {
    if (!object(g) || !nonempty(g.id) || groups.has(g.id) || !uniqueStrings(g.itemKeys) || g.itemKeys.length < 2 || !g.itemKeys.every(k => keys.has(k))) return fail();
    groups.add(g.id);
    if (!g.itemKeys.every(k => items.some(i => i.itemKey === k && i.variantGroup === g.id))) return fail();
  }
  for (const item of value.items) if (item.variantGroup !== null && !value.variantGroups.some(g => g.id === item.variantGroup && g.itemKeys.includes(item.itemKey))) return fail();
  if (value.variantReview === 'reviewed-none' && value.variantGroups.length) return fail();
  return freeze(value as unknown as Manifest);
}
export const practiceManifest = parseManifest(data);
