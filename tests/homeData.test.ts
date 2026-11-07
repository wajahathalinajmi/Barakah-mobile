import { defaultTrackerState, normalizeTrackerState } from '../src/types/tracker';
import { hadithForDay, reflectionForDay, streaks } from '../src/features/home/homeData';
import { shiftDate } from '../src/utils/dates';

describe('home data helpers', () => {
  it('keeps date navigation on calendar dates across month boundaries', () => {
    expect(shiftDate('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDate('2024-03-01', -1)).toBe('2024-02-29');
  });

  it('uses a stable Hadith and reflection for the same day', () => {
    expect(hadithForDay('2026-10-18')).toEqual(hadithForDay('2026-10-18'));
    expect(reflectionForDay('2026-10-18')).toEqual(reflectionForDay('2026-10-18'));
    expect(hadithForDay('2026-10-18').source).toContain('Sahih');
  });

  it('counts a missed-today streak from yesterday and detects the best run', () => {
    const state = defaultTrackerState();
    state.habits = [{ id: 'quran', name: 'Read Qur’an', category: 'Qur’an' }];
    state.logs['2026-10-15'] = { quran: 'done' };
    state.logs['2026-10-16'] = { quran: 'done' };
    state.logs['2026-10-17'] = { quran: 'done' };
    expect(streaks(state, '2026-10-18')).toEqual({ current: 3, best: 3 });
    state.logs['2026-10-18'] = { quran: 'done' };
    expect(streaks(state, '2026-10-18')).toEqual({ current: 4, best: 4 });
  });

  it('migrates the Java app bookmark, saved du’a, and note shapes', () => {
    const migrated = normalizeTrackerState({
      quran: { mode: 'verse', bookmarks: ['2:255'] },
      savedDuas: ['entry-000001'],
      learnNotes: [{ id: 'note-1', title: 'Reflection', body: 'Keep returning.', createdAt: '2026-10-18T12:00:00+05:30' }],
    });
    expect(migrated.quran.bookmarks[0]).toMatchObject({ surahId: 2, surahName: 'Surah 2', ayah: 255 });
    expect(migrated.savedDuaIds).toEqual(['entry-000001']);
    expect(migrated.learnNotes[0]).toMatchObject({ id: 'note-1', title: 'Reflection', body: 'Keep returning.', date: '2026-10-18' });
  });
});
