import { tajweedParts } from '../src/utils/tajweed';

describe('Quran tajweed markup', () => {
  it('parses Al Quran Cloud single-bracket markers without leaking syntax', () => {
    const parts = tajweedParts('بِسْمِ [h:1[ٱ]للَّهِ [h:2[ٱ][l[ل]رَّحْمَ[n[ـٰ]نِ', true);
    expect(parts.map((part) => part.text).join('')).toBe('بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ');
    expect(parts.some((part) => /\[[a-z]|\]/i.test(part.text))).toBe(false);
    expect(parts.find((part) => part.text === 'ٱ')?.color).toBe('#929292');
    expect(parts.find((part) => part.text === 'ـٰ')?.color).toBe('#537FFF');
  });

  it('keeps unmarked Uthmani Arabic byte-for-byte', () => {
    const text = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';
    expect(tajweedParts(text, true)).toEqual([{ text }]);
  });

  it('removes color only while retaining all marked Arabic when disabled', () => {
    const text = '[h:1[ٱ]للَّهِ';
    expect(tajweedParts(text, false).map((part) => part.text).join('')).toBe('ٱللَّهِ');
    expect(tajweedParts(text, false).some((part) => part.color)).toBe(false);
  });
});
