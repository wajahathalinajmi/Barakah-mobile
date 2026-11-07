import { defaultTrackerState, normalizeTrackerState } from '../src/types/tracker';
import { toSharedTrackerState } from '../src/services/trackerRepository';

describe('shared website and app tracker format', () => {
  it('serializes bookmarks and saved duas using the website keys', () => {
    const state = defaultTrackerState();
    state.quran.bookmarks = [{ surahId: 2, surahName: 'Al-Baqarah', ayah: 255 }];
    state.savedDuaIds = ['dua-entry-0'];
    const shared = toSharedTrackerState(state);
    expect(shared.quran.bookmarks).toEqual(['2:255']);
    expect(shared.savedDuas).toEqual(['dua-entry-0']);
    expect(shared).not.toHaveProperty('savedDuaIds');
    state._syncMeta = { updatedAt: '2026-10-20T10:00:00.000Z', pendingOps: [{ path: ['habits'], value: [] }] };
    expect(toSharedTrackerState(state)).not.toHaveProperty('_syncMeta');
  });

  it('round-trips website adhkar counters, dua saves, notes and bookmarks', () => {
    const state = normalizeTrackerState({
      quran: { bookmarks: ['2:255'] },
      savedDuas: ['dua-entry-0'],
      adhkarCounts: { '2026-10-20': { 'morning-1': 3 } },
      learnNotes: [{ id: 'note-1', title: 'Reflection', body: 'Remember.', createdAt: '2026-10-20T10:00:00.000Z', updatedAt: '2026-10-20T10:00:00.000Z' }],
    });
    expect(state.quran.bookmarks[0]).toMatchObject({ surahId: 2, ayah: 255 });
    expect(state.savedDuaIds).toEqual(['dua-entry-0']);
    expect(state.adhkarCounts['2026-10-20']['morning-1']).toBe(3);
    expect(state.learnNotes[0].createdAt).toBe('2026-10-20T10:00:00.000Z');
  });
});
