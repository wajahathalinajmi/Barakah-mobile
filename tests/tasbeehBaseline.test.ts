import { defaultTrackerState, normalizeTrackerState } from '../src/types/tracker';
import { addDailyCounter, incrementDailyCounter, countersForDay, rememberedDhikrNames, deleteSavedDhikrName, deleteDailyDhikrRecord, hideDailyCounter } from '../src/features/home/tasbeehData';
describe('B00 dated tasbeeh baseline using synthetic data', () => {
  it('keeps daily counts separate and retains historical days after normalization', () => {
    const state = defaultTrackerState();
    addDailyCounter(state, '2026-10-23', 'Fixture dhikr');
    const id = countersForDay(state, '2026-10-23')[0].id;
    incrementDailyCounter(state, '2026-10-23', id);
    expect(countersForDay(state, '2026-10-24')).toEqual([]);
    addDailyCounter(state, '2026-10-24', 'Fixture dhikr');
    expect(countersForDay(state, '2026-10-24')[0].count).toBe(0);
    expect(countersForDay(normalizeTrackerState(JSON.parse(JSON.stringify(state))), '2026-10-23')[0].count).toBe(1);
  });
  it('removes a remembered suggestion without deleting daily history and can re-add it', () => {
    const state = defaultTrackerState(); addDailyCounter(state, '2026-10-24', 'Fixture dhikr');
    deleteSavedDhikrName(state, 'Fixture dhikr');
    expect(rememberedDhikrNames(state)).not.toContain('Fixture dhikr');
    expect(countersForDay(state, '2026-10-24')).toHaveLength(1);
    addDailyCounter(state, '2026-10-25', 'Fixture dhikr');
    expect(rememberedDhikrNames(state)).toContain('Fixture dhikr');
  });
  it('restores a hidden counter and deletes only the selected day', () => {
    const state = defaultTrackerState(); addDailyCounter(state, '2026-10-24', 'Fixture dhikr');
    const id = countersForDay(state, '2026-10-24')[0].id;
    incrementDailyCounter(state, '2026-10-24', id); hideDailyCounter(state, '2026-10-24', id);
    expect(addDailyCounter(state, '2026-10-24', 'Fixture dhikr')).toBe('restored');
    expect(countersForDay(state, '2026-10-24')[0].count).toBe(1);
    addDailyCounter(state, '2026-10-25', 'Fixture dhikr');
    deleteDailyDhikrRecord(state, '2026-10-24', id);
    expect(countersForDay(state, '2026-10-24')).toEqual([]);
    expect(countersForDay(state, '2026-10-25')).toHaveLength(1);
  });
});
