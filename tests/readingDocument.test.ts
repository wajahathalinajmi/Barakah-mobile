import { readingDocument } from '../src/features/quran/readingDocument';
import { tajweedParts } from '../src/utils/tajweed';

describe('continuous Arabic shaping document', () => {
  const arabic = 'بِسْمِ [h:1[ٱ]للَّهِ [h:2[ٱ][l[ل]رَّحْمَ[n[ـٰ]نِ الرَّحِيمِ';
  it('preserves every source code point and whitespace without creating colour-run spaces', () => {
    const source = `  ${arabic}\n\t`;
    const result = readingDocument([{ numberInSurah: 1, text: source }], true);
    expect(result.text).toBe(tajweedParts(source, false).map((part) => part.text).join('') + ' ﴿١﴾ ');
    expect(result.words.map((word) => word.text)).toEqual(['بِسْمِ', 'ٱللَّهِ', 'ٱلرَّحْمَـٰنِ', 'الرَّحِيمِ']);
  });
  it('uses identical continuous text and word offsets with colours enabled or disabled', () => {
    const ayahs = [{ numberInSurah: 89, text: arabic }];
    const plain = readingDocument(ayahs, false);
    const colored = readingDocument(ayahs, true);
    expect(plain.text).toBe(colored.text);
    expect(plain.words).toEqual(colored.words);
    expect(colored.spans.length).toBeGreaterThan(plain.spans.length);
    expect(colored.text).not.toMatch(/[\[\]a-z0-9]/i);
  });
  it('maps colour ranges to the unchanged full text, including combining marks', () => {
    const result = readingDocument([{ numberInSurah: 2, text: 'كِتَ[n[ـٰ]بٌ مِّنْ' }], true, () => '#FFFFFF');
    expect(result.text.slice(result.spans[0].start, result.spans[0].end)).toBe('ـٰ');
    for (const word of result.words) expect(result.text.slice(word.start, word.end)).toBe(word.text);
    expect(result.spans.every((span) => span.color === '#FFFFFF')).toBe(true);
  });
  it('separates ayah markers from selectable words and invalidates stale measurements on colour changes', () => {
    const ayahs = [{ numberInSurah: 1, text: arabic }, { numberInSurah: 2, text: 'الْحَمْدُ لِلَّهِ' }];
    const result = readingDocument(ayahs, true);
    expect(result.text).toContain('﴿١﴾ ');
    expect(result.text.endsWith('﴿٢﴾ ')).toBe(true);
    expect(result.words.some((word) => /[﴿﴾]/.test(word.text))).toBe(false);
    expect(result.id).not.toBe(readingDocument(ayahs, true, () => '#FFFFFF').id);
  });
});
it('relocates a sourced prefatory Bismillah only for the ceremonial opening and records marker offsets', () => {
  const source = 'بِسْمِ [h:1[ٱ]للَّهِ ٱلرَّحْمَـٰنِ الرَّحِيمِ تَبَارَكَ';
  const ayahs = [{ numberInSurah: 1, text: source }];
  const open = readingDocument(ayahs, true, undefined, { ornate: true, openingSurah: 67 });
  expect(open.text).toBe('تَبَارَكَ ﴿١﴾ ');
  const [marker] = open.markers;
  expect(marker).toMatchObject({ passageIndex: 0, label: '١' });
  expect(open.text.slice(marker.start, marker.end)).toBe('﴿١﴾');
  for (const openingSurah of [1, 9]) {
    expect(readingDocument(ayahs, false, undefined, { ornate: true, openingSurah }).text).toContain('بِسْمِ');
  }
  expect(ayahs[0].text).toBe(source);
});
