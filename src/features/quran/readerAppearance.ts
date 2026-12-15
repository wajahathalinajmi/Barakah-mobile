export const openingBismillah = 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ';

const bareArabic = (text: string) => text.normalize('NFD')
  .replace(/[\p{Mark}\u0640\u06D6-\u06ED]/gu, '').replace(/ٱ/g, 'ا');
const bismillahWords = bareArabic(openingBismillah);

// The source sometimes includes a prefatory formula in the first returned ayah.
// Relocate that exact prefix for display only. Al-Fatihah 1 is the formula itself.
export function prefatoryBismillahEnd(text: string, surahId: number, ayah: number): number {
  if (surahId === 1 || surahId === 9 || ayah !== 1) return 0;
  const prefix = text.match(/^\s*\S+\s+\S+\s+\S+\s+\S+\s+/u)?.[0];
  if (!prefix || bareArabic(prefix).trim().replace(/\s+/gu, ' ') !== bismillahWords) return 0;
  return prefix.length;
}

export function softTajweed(color: string, ink: string) {
  const rule = Number.parseInt(color.slice(1), 16);
  const base = Number.parseInt(ink.slice(1), 16);
  return '#' + [16, 8, 0].map(shift => Math.round(
    ((rule >> shift) & 255) * 0.72 + ((base >> shift) & 255) * 0.28,
  ).toString(16).padStart(2, '0')).join('');
}
