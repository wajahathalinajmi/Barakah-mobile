import { quranJson, type QuranAyah } from './quranResources';

export type EditorialTranslation = { edition: string; translator: string; text: string };
export type TafsirBlock = { kind: 'heading' | 'prose'; text: string };

const comparativeEditions = [
  { edition: 'en.pickthall', translator: 'Marmaduke Pickthall' },
  { edition: 'en.yusufali', translator: 'Abdullah Yusuf Ali' },
] as const;

export async function loadEditorialTranslations(surah: number, ayah: number, signal: AbortSignal) {
  const editions = comparativeEditions.map(({ edition }) => edition).join(',');
  const records = await quranJson<(QuranAyah & { edition?: { identifier?: string } })[]>(
    `https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/editions/${editions}`, signal,
  );
  if (!Array.isArray(records)) throw new Error('Comparative translations are unavailable.');
  return comparativeEditions.map(({ edition, translator }) => {
    const record = records.find(item => item?.edition?.identifier === edition);
    const text = record?.text;
    if (record?.surah?.number !== surah || record.numberInSurah !== ayah || typeof text !== 'string' || !text.trim()) {
      throw new Error('The translation source returned a different or incomplete ayah.');
    }
    return { edition, translator, text };
  });
}

function plainText(html: string): string {
  return html
    .replace(/<\/(?:p|div|h[1-6]|li|blockquote)>/gi, '\n\n')
    .replace(/<br\s*\/?\s*>/gi, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function parseTafsirBlocks(html: string): TafsirBlock[] {
  const blocks: TafsirBlock[] = [];
  const append = (content: string, kind: TafsirBlock['kind']) => {
    for (const text of plainText(content).split(/\n\s*\n/).filter(Boolean)) {
      blocks.push({ kind, text: text.trim() });
    }
  };

  let offset = 0;
  for (const heading of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    append(html.slice(offset, heading.index), 'prose');
    append(heading[2], 'heading');
    offset = heading.index + heading[0].length;
  }
  append(html.slice(offset), 'prose');
  return blocks;
}
