import data from './core-window-definitions.json';
import type { CollectionId, Review } from './types';
export type CoreWindowId = 'morning' | 'evening';
export type AnchorName = 'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Sunset' | 'Maghrib' | 'Isha';
export type CoreWindowDefinition = Review & Readonly<{
  windowId: CoreWindowId; definitionVersion: 1; collection: CollectionId;
  anchors: Readonly<{ start: AnchorName; end: AnchorName }>;
  extended: Readonly<{ endpoint: 'unset'; enabled: false }>;
}>;
// Static data only; extended evaluation is not exposed.
export const coreWindowDefinitions: readonly CoreWindowDefinition[] = Object.freeze(data.map(definition => Object.freeze({
  ...definition, anchors: Object.freeze(definition.anchors), extended: Object.freeze(definition.extended),
})) as readonly CoreWindowDefinition[]);
export function windowTimingReview(windowId: unknown): Review | null {
  return coreWindowDefinitions.find(definition => definition.windowId === windowId) ?? null;
}
