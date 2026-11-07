import type { TrackerState } from '@/types/tracker';
import { shiftDate } from '@/utils/dates';

export const dailyHadiths = [
  { text: 'The most beloved action to Allah’s Messenger was that whose doer did it continuously and regularly.', narrator: 'Narrated by ʿĀ’ishah', source: 'Sahih al-Bukhari 6462', url: 'https://sunnah.com/bukhari:6462' },
  { text: 'There are two blessings that many people are deceived into losing: health and free time.', narrator: 'Narrated by Ibn ʿAbbās', source: 'Sahih al-Bukhari 6412', url: 'https://sunnah.com/bukhari:6412' },
  { text: 'Whoever believes in Allah and the Last Day should speak what is good or keep quiet.', narrator: 'Narrated by Abu Hurairah', source: 'Sahih al-Bukhari 6018', url: 'https://sunnah.com/bukhari:6018' },
  { text: 'The most beloved things with which My slave comes nearer to Me are what I have enjoined upon him.', narrator: 'Narrated by Abu Hurairah', source: 'Sahih al-Bukhari 6502', url: 'https://sunnah.com/bukhari:6502' },
  { text: 'Allah helps His servant as long as the servant helps his brother.', narrator: 'Narrated by Abu Hurairah', source: 'Sahih Muslim 2699a', url: 'https://sunnah.com/muslim:2699a' },
  { text: 'The most beloved deed to Allah is the most regular and constant, even if it were little.', narrator: 'Narrated by ʿĀ’ishah', source: 'Sahih al-Bukhari 6464', url: 'https://sunnah.com/bukhari:6464' },
];

const dailyReflections = [
  ['Begin again with intention.', 'Choose one small act of worship you can return to today, and give it your full attention.'],
  ['Make space for gratitude.', 'Pause for a moment and name one blessing you might otherwise have passed by.'],
  ['Let a small good deed be enough.', 'What is one gentle, meaningful step you can take with the time and energy you have today?'],
  ['Carry kindness into the day.', 'Think of one person who could use patience, encouragement, or a thoughtful word from you.'],
  ['Return without self-judgment.', 'If a routine slipped, begin again from where you are. A fresh intention can start in this moment.'],
  ['Make your intention clear.', 'Before your next task, take a breath and remember why you want to do it well.'],
  ['Notice what you can sustain.', 'A practice that fits your real life is one you can keep returning to.'],
];

function dateIndex(day: string, length: number): number {
  const [year, month, date] = day.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, date) / 86_400_000) % length;
}

export function hadithForDay(day: string) { return dailyHadiths[dateIndex(day, dailyHadiths.length)]; }
export function reflectionForDay(day: string) { return dailyReflections[dateIndex(day, dailyReflections.length)]; }

function hasPractice(state: TrackerState, date: string): boolean {
  const row = state.logs[date];
  return Boolean(row && state.habits.some((habit) => row[habit.id] === 'done'));
}

export function streaks(state: TrackerState, today: string) {
  const currentStart = hasPractice(state, today) ? today : hasPractice(state, shiftDate(today, -1)) ? shiftDate(today, -1) : '';
  let current = 0;
  if (currentStart) {
    let cursor = currentStart;
    while (hasPractice(state, cursor)) { current += 1; cursor = shiftDate(cursor, -1); }
  }
  const days = Object.keys(state.logs).filter((date) => hasPractice(state, date)).sort();
  let best = 0; let run = 0; let previous = '';
  for (const date of days) {
    run = previous && shiftDate(previous, 1) === date ? run + 1 : 1;
    best = Math.max(best, run); previous = date;
  }
  return { current, best };
}
