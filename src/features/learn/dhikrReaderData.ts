import { duaLibrary, entrySegments, prophets, referenceLabel, routine, type DuaEntry } from './library';

export type DailyMode = 'morning' | 'evening';
export type DhikrPassage = {
  id: string;
  label: string;
  arabic?: string;
  translation?: string;
  transliteration?: string;
  target?: number;
  countKey?: string;
  audio?: string;
  ayah?: string;
  source: string[];
  context?: string;
  url?: string;
};

export const dailyTitles = { morning: 'Morning Adhkar', evening: 'Evening Adhkar' };

export const dailyPassages = Object.fromEntries(
  (['morning', 'evening'] as const).map(mode => [mode, routine(mode).map(item => ({
    id: `dhikr:${mode}-${item.order}`,
    label: item.translation || item.content,
    arabic: item.content,
    translation: item.translation,
    transliteration: item.transliteration,
    target: Number(item.count) || undefined,
    countKey: `${mode}-${item.order}`,
    audio: item.audio,
    source: [item.source || 'Reference not supplied by the dataset.', 'Seen-Arabic Adhkar database · MIT license'],
    context: [item.count_description, item.fadl, item.hadith_english_text].filter(Boolean).join('\n\n'),
  }))]),
) as Record<DailyMode, DhikrPassage[]>;

export function hisnPassages(entry: DuaEntry): DhikrPassage[] {
  return entrySegments(entry).map(segment => ({
    id: segment.kind === 'guidance' ? `${entry.id}-guidance-${segment.index}` : `${entry.id}-${segment.index}`,
    label: segment.dua.translation || segment.dua.arabic || entry.title,
    arabic: segment.dua.arabic,
    translation: segment.dua.translation,
    transliteration: segment.dua.transliteration,
    target: segment.kind === 'recitation' ? segment.count : undefined,
    countKey: segment.kind === 'recitation' && segment.count ? `hisn:${entry.id}:${segment.index}` : undefined,
    context: segment.condition,
    audio: segment.recordings[0]?.url,
    source: [
      `Hisn al-Muslim by Saʿid ibn Ali ibn Wahf al-Qahtani${entry.sourceReference ? ` · Entry ${entry.sourceReference}` : ''}`,
      ...new Set([...(segment.dua.references ?? []), ...(entry.references ?? [])].map(referenceLabel).filter(Boolean)),
      'OpenDua v0.0.4 · CC BY 4.0',
    ],
  }));
}

export const afterPrayerPassages = duaLibrary.entries
  .filter(entry => entry.chapterId === 'chapter-000025')
  .flatMap(hisnPassages);

export const propheticPassages = prophets.map(prophet => ({
  id: prophet.id,
  title: prophet.name,
  passages: [
    ...prophet.items.map(({ ayah }) => ({
      id: `dhikr:prophetic:${prophet.id}:${ayah}`, label: `Quran · ${ayah}`, ayah,
      source: [`Quran · ${ayah}`, 'Arabic and Saheeh International meaning via Al Quran Cloud'],
      url: `https://quran.com/${ayah}`,
    })),
    ...(prophet.hadith ?? []).map(hadith => ({
      id: `dhikr:prophetic:${prophet.id}:${hadith.url}`, label: hadith.meaning,
      arabic: hadith.arabic, translation: hadith.meaning, source: [hadith.source], context: hadith.note, url: hadith.url,
    })),
  ] satisfies DhikrPassage[],
}));

export function savedHisnEntries(ids: ReadonlySet<string>) {
  return duaLibrary.entries.filter(entry => hisnPassages(entry).some(passage => ids.has(passage.id)));
}

export const freePassage: DhikrPassage = {
  id: 'dhikr:free:subhanallah', label: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ',
  transliteration: 'SubhanAllah', translation: 'Glory be to Allah.',
  source: ['Sahih Muslim 2137'], url: 'https://sunnah.com/muslim:2137',
};

