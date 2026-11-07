import { defaultTrackerState } from '../src/types/tracker';
import { rewardSnapshot } from '../src/features/rewards/rewardsData';
import { analyticsSnapshot, arabicInitial } from '../src/features/profile/profileData';
import { shiftDate } from '../src/utils/dates';

describe('website-aligned Rewards', () => {
  const today = '2026-10-24';
  it('does not earn a badge from empty or partial check-ins', () => {
    const state = defaultTrackerState(); state.logs[today] = { a: 'partial', b: 'skip' };
    expect(rewardSnapshot(state, today)).toMatchObject({ current: 0, best: 0, earned: [], next: { days: 3 } });
  });
  it('counts historical completed intentions and preserves earned badges across missed days', () => {
    const state = defaultTrackerState(); for (let i = 3; i < 10; i++) state.logs[shiftDate(today, -i)] = { old: 'done' };
    expect(rewardSnapshot(state, today)).toMatchObject({ current: 0, best: 7, next: { days: 14 } });
    expect(rewardSnapshot(state, today).earned.map(item => item.days)).toEqual([3, 7]);
  });
  it('allows yesterday to start a current streak and ignores malformed log keys', () => {
    const state = defaultTrackerState(); state.logs[shiftDate(today, -1)] = { a: 'done' }; state.logs.invalid = { a: 'done' };
    expect(rewardSnapshot(state, today)).toMatchObject({ current: 1, best: 1 });
  });
  it('has no next milestone after all six are earned', () => {
    const state = defaultTrackerState(); for (let i = 0; i < 100; i++) state.logs[shiftDate(today, -i)] = { a: 'done' };
    expect(rewardSnapshot(state, today).earned).toHaveLength(6); expect(rewardSnapshot(state, today).next).toBeUndefined();
  });
});
describe('website-aligned Spiritual Analytics', () => {
  const today = '2026-10-24';
  it('handles an empty account without NaN or fictional history', () => {
    const result = analyticsSnapshot(defaultTrackerState(), today);
    expect(result).toMatchObject({ rate: 0, todayDone: 0, bestDay: 0, active: 0, categories: [], history: [] });
    expect(result.days).toHaveLength(7); expect(result.days[0].key).toBe('2026-10-18'); expect(result.days[6].key).toBe(today);
  });
  it('uses best daily completions and active intentions instead of streak metrics', () => {
    const state = defaultTrackerState(); state.habits = [{ id: 'a', name: 'One', category: 'Prayer' }, { id: 'b', name: 'Two', category: 'Prayer' }];
    state.logs[today] = { a: 'done', b: 'partial', removed: 'done' }; state.logs['2026-10-20'] = { a: 'done', b: 'done' };
    const result = analyticsSnapshot(state, today);
    expect(result).toMatchObject({ total: 3, rate: 21, todayDone: 1, bestDay: 2, active: 2 });
    expect(result.categories).toEqual([{ category: 'Prayer', percent: 21 }]);
  });
  it('keeps category order and denominators consistent with the website', () => {
    const state = defaultTrackerState(); state.habits = [{ id: 'a', name: 'One', category: 'Qur’an' }, { id: 'b', name: 'Two', category: 'Prayer' }, { id: 'c', name: 'Three', category: 'Prayer' }];
    state.logs[today] = { a: 'done', b: 'done' };
    expect(analyticsSnapshot(state, today).categories).toEqual([{ category: 'Qur’an', percent: 14 }, { category: 'Prayer', percent: 7 }]);
  });
  it('limits category summaries to five and history to six intentions', () => {
    const state = defaultTrackerState(); state.habits = Array.from({ length: 8 }, (_, index) => ({ id: String(index), name: String(index), category: String(index) }));
    const result = analyticsSnapshot(state, today); expect(result.categories).toHaveLength(5); expect(result.history).toHaveLength(6); expect(result.active).toBe(8);
  });
  it('excludes older history from the seven-day summary', () => {
    const state = defaultTrackerState(); state.habits = [{ id: 'a', name: 'One', category: 'Prayer' }]; state.logs['2026-10-17'] = { a: 'done' };
    expect(analyticsSnapshot(state, today).rate).toBe(0);
  });
});
describe('website profile initials', () => {
  it.each([['Wajahath Ali', 'و'], ['Ali', 'ا'], ['محمد', 'م'], ['', 'ب'], ['🙂', 'ب']])('matches the website for %s', (name, expected) => expect(arabicInitial(name)).toBe(expected));
});
