import { tajweedParts } from '@/utils/tajweed';

export type ReadingDocument = {
  id: string;
  text: string;
  spans: { start: number; end: number; color: string }[];
  words: { start: number; end: number; index: number; text: string }[];
};

// Keep the source Unicode, whitespace and combining marks unchanged. Positions
// use UTF-16 offsets, which match Android Spannable and text hit-testing.
export function readingDocument(
  ayahs: { numberInSurah: number; text: string }[],
  colored: boolean,
  mapColor: (color: string) => string = (color) => color,
): ReadingDocument {
  const result: ReadingDocument = { id: '', text: '', spans: [], words: [] };
  for (const ayah of ayahs) {
    const ayahStart = result.text.length;
    for (const part of tajweedParts(ayah.text, colored)) {
      const start = result.text.length;
      result.text += part.text;
      if (part.color && part.text.length) result.spans.push({ start, end: result.text.length, color: mapColor(part.color) });
    }
    const arabic = result.text.slice(ayahStart);
    let index = 0;
    for (const match of arabic.matchAll(/\S+/gu)) {
      const start = ayahStart + match.index!;
      result.words.push({ start, end: start + match[0].length, index: index++, text: match[0] });
    }
    const markerStart = result.text.length;
    const number = String(ayah.numberInSurah).replace(/\d/g, (digit) => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]);
    result.text += ` ﴿${number}﴾ `;
    result.spans.push({ start: markerStart, end: result.text.length, color: mapColor('#9AAB72') });
  }
  let hash = 2166136261;
  const content = JSON.stringify([result.text, result.spans]);
  for (let i = 0; i < content.length; i++) hash = Math.imul(hash ^ content.charCodeAt(i), 16777619);
  result.id = String(hash >>> 0);
  return result;
}