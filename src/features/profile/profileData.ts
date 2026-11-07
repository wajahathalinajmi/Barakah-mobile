import type { TrackerState } from '@/types/tracker';
import { localDate, shiftDate } from '@/utils/dates';
export const prayerMethods = [
  { value: '3', label: 'Muslim World League' }, { value: '1', label: 'University of Islamic Sciences, Karachi' },
  { value: '2', label: 'ISNA' }, { value: '4', label: 'Umm Al-Qura, Makkah' }, { value: '5', label: 'Egyptian General Authority' },
];
export function arabicInitial(name: string) {
  const first = Array.from(name.trim())[0] || 'ب';
  if (/[\u0600-\u06ff]/.test(first)) return first;
  return ({ a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'إ', f: 'ف', g: 'ج', h: 'ه', i: 'إ', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب', q: 'ق', r: 'ر', s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', x: 'خ', y: 'ي', z: 'ز' } as Record<string, string>)[first.toLowerCase()] || 'ب';
}
/** Mirrors the website's last-seven-day current-intention/category analytics. */
export function analyticsSnapshot(state: Pick<TrackerState, 'habits' | 'logs'>, today = localDate()) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const key = shiftDate(today, index - 6);
    return { key, label: new Date(`${key}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }), done: state.habits.filter(h => state.logs[key]?.[h.id] === 'done').length };
  });
  const total = days.reduce((sum, day) => sum + day.done, 0);
  const rate = state.habits.length ? Math.round(total / (state.habits.length * 7) * 100) : 0;
  const categories = [...new Set(state.habits.map(h => h.category))].slice(0, 5).map(category => {
    const habits = state.habits.filter(h => h.category === category);
    const done = days.reduce((sum, day) => sum + habits.filter(h => state.logs[day.key]?.[h.id] === 'done').length, 0);
    return { category, percent: Math.round(done / (habits.length * 7) * 100) };
  });
  return { days, rate, total, todayDone: days[6].done, bestDay: Math.max(0, ...days.map(day => day.done)), active: state.habits.length, categories, history: state.habits.slice(0, 6) };
}
