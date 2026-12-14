import { prefatoryBismillahEnd } from './readerAppearance';
import { defaultAyahMarkerColor } from '@/theme/quranTajweed';
import { tajweedParts } from '@/utils/tajweed';

export type ReadingDocument = {
  id: string;
  text: string;
  spans: { start: number; end: number; color: string }[];
  markers: { start: number; end: number; label: string; passageIndex: number }[];
  words: { start: number; end: number; index: number; text: string }[];
};

// Keep the source Unicode, whitespace and combining marks unchanged. Positions
// use UTF-16 offsets, which match Android Spannable and text hit-testing.
export function readingDocument(
  ayahs: { numberInSurah: number; text: string }[],
  colored: boolean,
  mapColor: (color: string) => string = (color) => color,
  presentation?: { openingSurah?: number; ornate: boolean },
): ReadingDocument {
  const result: ReadingDocument = { id: '', text: '', spans: [], words: [], markers: [] };
  for (const [passageIndex, ayah] of ayahs.entries()) {
    const ayahStart = result.text.length;
    const parts = tajweedParts(ayah.text, colored);
    let skip = presentation?.openingSurah === undefined ? 0 :
      prefatoryBismillahEnd(parts.map(part => part.text).join(''), presentation.openingSurah, ayah.numberInSurah);
    for (const part of parts) {
      const text = part.text.slice(skip);
      skip = Math.max(0, skip - part.text.length);
      const start = result.text.length;
      result.text += text;
      if (part.color && text.length) result.spans.push({ start, end: result.text.length, color: mapColor(part.color) });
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
    if (presentation?.ornate) {
      result.markers.push({ start: markerStart + 1, end: result.text.length - 1, label: number, passageIndex });
    } else {
      result.spans.push({ start: markerStart, end: result.text.length, color: mapColor(defaultAyahMarkerColor) });
    }
  }
  let hash = 2166136261;
  const content = JSON.stringify([result.text, result.spans, result.markers]);
  for (let i = 0; i < content.length; i++) hash = Math.imul(hash ^ content.charCodeAt(i), 16777619);
  result.id = String(hash >>> 0);
  return result;
}