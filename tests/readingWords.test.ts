import { readingWords } from '../src/features/quran/readingWords';
import { tajweedParts } from '../src/utils/tajweed';

describe('Arabic reading words', () => {
  const text = 'بِسْمِ [h:1[ٱ]للَّهِ [h:2[ٱ][l[ل]رَّحْمَ[n[ـٰ]نِ الرَّحِيمِ';
  it('keeps joined letters in one selectable word across tajweed color changes', () => {
    const words = readingWords(text, true);
    expect(words.map((word) => word.text)).toEqual(['بِسْمِ', 'ٱللَّهِ', 'ٱلرَّحْمَـٰنِ', 'الرَّحِيمِ']);
    expect(words[2].parts.map((part) => part.text).join('')).toBe(words[2].text);
    expect(words[2].parts.some((part) => part.color)).toBe(true);
  });
  it('preserves source Arabic and word indexes in both reading editions', () => {
    for (const colored of [true, false]) {
      const words = readingWords(text, colored);
      expect(words.map((word) => word.text).join(' ')).toBe(tajweedParts(text, false).map((part) => part.text).join(''));
      expect(words.every((word) => word.parts.map((part) => part.text).join('') === word.text)).toBe(true);
    }
    expect(readingWords(text, false).flatMap((word) => word.parts).some((part) => part.color)).toBe(false);
  });
  it('does not leak rule annotations or create empty words from repeated whitespace', () => {
    const words = readingWords('  [h:12[ٱ]للَّهِ\n\tأَكْبَرُ  ', true);
    expect(words.map((word) => word.text)).toEqual(['ٱللَّهِ', 'أَكْبَرُ']);
    expect(words.flatMap((word) => word.parts).some((part) => /[\[\]a-z0-9]/i.test(part.text))).toBe(false);
  });
});
