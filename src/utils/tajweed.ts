export const tajweedColors: Record<string, string> = {
  n: '#537FFF', p: '#4050FF', m: '#000EBC', o: '#2144C1', q: '#DD0008',
  c: '#D500B7', f: '#9400A8', w: '#58B800', i: '#26BFFD', a: '#169777',
  u: '#169200', h: '#929292', s: '#929292', l: '#929292', d: '#929292',
  b: '#929292', g: '#EE741E',
};

export function tajweedParts(text: string, enabled: boolean): { text: string; color?: string }[] {
  const parts: { text: string; color?: string }[] = [];
  // Al Quran Cloud format: [rule[span] or [rule:annotation[span].
  const pattern = /\[([a-z])(?::\d+)?\[([^\[\]]*)\]/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > cursor) parts.push({ text: text.slice(cursor, match.index) });
    parts.push({ text: match[2], color: enabled ? tajweedColors[match[1]] : undefined });
    cursor = pattern.lastIndex;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  if (parts.length === 0) return [{ text }];
  return parts;
}
