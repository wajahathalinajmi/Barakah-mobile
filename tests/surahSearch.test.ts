import { rankSurahs } from '../src/features/quran/surahSearch';

const chapters = [
  { number: 1, englishName: 'Al-Faatiha', englishNameTranslation: 'The Opening' },
  { number: 2, englishName: 'Al-Baqara', englishNameTranslation: 'The Cow' },
  { number: 3, englishName: 'Aal-i-Imraan', englishNameTranslation: 'The Family of Imraan' },
  { number: 36, englishName: 'Yaseen', englishNameTranslation: 'Yaseen' },
];
describe('Surah search', () => {
  it.each(['Fatiha', 'Fathia', 'surah fatiha', 'The Opening', '001'])('finds Al-Faatiha for %s', (query) => {
    expect(rankSurahs(chapters, query)[0]?.number).toBe(1);
  });
  it('supports partial names and omitted vowels', () => {
    expect(rankSurahs(chapters, 'baq')[0]?.number).toBe(2);
    expect(rankSurahs(chapters, 'baqra')[0]?.number).toBe(2);
    expect(rankSurahs(chapters, 'yase')[0]?.number).toBe(36);
  });
  it('returns no choices for blank or unrelated input', () => {
    expect(rankSurahs(chapters, '  ')).toEqual([]);
    expect(rankSurahs(chapters, 'zzzzzzzzzz')).toEqual([]);
  });
});
