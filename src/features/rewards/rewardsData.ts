import type { TrackerState } from '@/types/tracker';
import { localDate, shiftDate } from '@/utils/dates';
export const milestones = [
  { days: 3, title: 'First Steps', tier: 'Seedling', color: '#82966B' },
  { days: 7, title: 'A Steady Week', tier: 'Bronze', color: '#AE7952' },
  { days: 14, title: 'Two Weeks of Intention', tier: 'Silver', color: '#738B92' },
  { days: 30, title: 'A Month of Showing Up', tier: 'Gold', color: '#B9954A' },
  { days: 60, title: 'Growing Roots', tier: 'Emerald', color: '#3F765C' },
  { days: 100, title: 'One Hundred Days', tier: 'Legacy', color: '#856C9A' },
];
export type Milestone = typeof milestones[number];
/** Same completed-day definition as rewards.js on the website, including historical intentions. */
export function rewardSnapshot(state: Pick<TrackerState, 'logs'>, today = localDate()) {
  const practiced = (key: string) => Object.values(state.logs[key] || {}).some(value => value === 'done');
  const days = Object.keys(state.logs).filter(key => /^\d{4}-\d{2}-\d{2}$/.test(key) && practiced(key)).sort();
  let best = 0, run = 0, previous = '';
  for (const day of days) { run = previous && shiftDate(previous, 1) === day ? run + 1 : 1; best = Math.max(best, run); previous = day; }
  let current = 0, day = practiced(today) ? today : shiftDate(today, -1);
  while (current < 3660 && practiced(day)) { current++; day = shiftDate(day, -1); }
  return { best, current, earned: milestones.filter(item => best >= item.days), next: milestones.find(item => best < item.days) };
}
