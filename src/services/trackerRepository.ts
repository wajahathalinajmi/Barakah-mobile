import { supabasePublicKey, supabaseUrl } from './supabase';
import { readLocalState, writeLocalState } from './localDatabase';
import { defaultTrackerState, normalizeTrackerState, type TrackerState } from '@/types/tracker';
import { clone, newJournal, type Doc, type Journal } from './trackerProtocol';
import { createTrackerCloud } from './trackerCloud';
import { sharedBookmarkQuran } from './trackerPreservation';
import { TrackerSession, type SessionDependencies, type SyncStatus } from './trackerSession';
export type { SyncStatus };

export function toSharedTrackerState(state: TrackerState): Doc & { quran: Doc & { bookmarks: string[] }; savedDuas: string[] } {
  const { savedDuaIds, _syncMeta: _private, ...rest } = state;
  return JSON.parse(JSON.stringify({ ...rest, quran: sharedBookmarkQuran(state.quran as unknown as Record<string, unknown>), savedDuas: savedDuaIds }));
}
export function createNativeTracker(owner: string, token: () => Promise<string>, onChange: SessionDependencies['onChange']) {
  const cloud = createTrackerCloud(supabaseUrl, supabasePublicKey, owner, token);
  return new TrackerSession({ ...cloud, onChange,
    async readLocal() {
      const local = await readLocalState(owner); if (!local) return null;
      const meta = local.state._syncMeta as { protocol?: number; journal?: Journal; base?: Doc } | undefined;
      if (meta?.protocol === 2 && (!meta.journal || !meta.base || typeof meta.base !== 'object' || Array.isArray(meta.base))) throw new Error('The local sync journal needs recovery; app storage has not been cleared.');
      const value = toSharedTrackerState(normalizeTrackerState(local.state));
      return { value, base: meta?.base ?? clone(value), journal: meta?.protocol === 2 ? meta.journal! : newJournal(), legacyPending: local.pending && meta?.protocol !== 2 };
    },
    async writeLocal(snapshot) {
      const state = normalizeTrackerState(snapshot.value);
      state._syncMeta = { protocol: 2, journal: snapshot.journal, base: snapshot.base };
      await writeLocalState(owner, state, !!snapshot.journal.pending.length || !!snapshot.journal.recoverySnapshot);
    },
  }, toSharedTrackerState(defaultTrackerState()));
}
