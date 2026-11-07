import { tajweedParts } from '@/utils/tajweed';

export type ReadingWord = { text: string; parts: { text: string; color?: string }[] };

// Split at source whitespace only. A tajweed color boundary can occur inside a
// joined Arabic word, so it must never create a word boundary or focus index.
export function readingWords(text: string, colored: boolean): ReadingWord[] {
  const words: ReadingWord[] = [];
  let current: ReadingWord = { text: '', parts: [] };
  for (const part of tajweedParts(text, colored)) {
    for (const piece of part.text.split(/(\s+)/)) {
      if (!piece) continue;
      if (/^\s+$/.test(piece)) {
        if (current.text) words.push(current);
        current = { text: '', parts: [] };
      } else {
        current.text += piece;
        current.parts.push({ text: piece, color: part.color });
      }
    }
  }
  if (current.text) words.push(current);
  return words;
}
