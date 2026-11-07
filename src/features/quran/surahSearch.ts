type ChapterName = { number: number; englishName: string; englishNameTranslation: string };
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\bsurah\b/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
  }
  return rows[a.length][b.length];
}

export function rankSurahs<T extends ChapterName>(chapters: T[], query: string): T[] {
  const needle = normalize(query);
  if (!needle) return [];
  return chapters.map((chapter) => {
    let score = Number(needle) === chapter.number ? 0 : Infinity;
    for (const name of [chapter.englishName, chapter.englishNameTranslation].map(normalize)) {
      const variants = [name, name.replace(/^(al|an|as|at|az|ash) /, ''), ...name.split(' ')];
      for (const value of variants) {
        if (!value) continue;
        if (value === needle) score = Math.min(score, 0);
        else if (value.startsWith(needle)) score = Math.min(score, 0.1);
        else if (value.includes(needle)) score = Math.min(score, 0.2);
        else score = Math.min(score, distance(needle, value) + Math.abs(needle.length - value.length) * 0.15);
      }
    }
    return { chapter, score };
  }).filter((item) => item.score <= Math.max(2, needle.length * 0.42)).sort((a, b) => a.score - b.score || a.chapter.number - b.chapter.number).slice(0, 8).map(({ chapter }) => chapter);
}
