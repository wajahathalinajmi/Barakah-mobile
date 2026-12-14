import { arabicFontAsset, arabicTypography, sanctuaryTokens } from '../src/theme/sanctuaryTokens';

const { readFileSync } = require('node:fs') as { readFileSync(path: string, encoding: 'utf8'): string };

it('retains the locked Sanctuary palette and grain values', () => {
  expect(sanctuaryTokens.dark).toMatchObject({
    bgBase: '#080C0B', bgGlowCenter: '#0F1816', inkPrimary: '#F2EFE9',
    inkTranslation: '#B8B4A8', inkMuted: '#7D8882', goldPrimary: '#C9A45C', goldText: '#B89652', grainOpacity: 0.032,
  });
  expect(sanctuaryTokens.light).toMatchObject({
    bgBase: '#EFE6D5', bgGlowCenter: '#F5EFE2', inkPrimary: '#1C1915',
    inkTranslation: '#4A463E', inkMuted: '#8C8272', goldPrimary: '#9A7635', goldText: '#9A7635', grainOpacity: 0.028,
  });
});

it('keeps the Quran text renderer on the shared font without a weight override', () => {
  expect(arabicFontAsset).toBe('Amiri-Regular.ttf');
  expect(arabicTypography).toEqual({ fontFamily: 'Amiri', textAlign: 'right', writingDirection: 'rtl' });
  const renderer = readFileSync('src/features/quran/QuranText.tsx', 'utf8');
  expect(renderer).toContain('fontAsset={arabicFontAsset}');
  expect(renderer).toContain('...arabicTypography');
  expect(renderer).not.toMatch(/fontWeight|NotoNaskhArabic/);
});

it('keeps the reader screens free of the rejected hardcoded colors', () => {
  for (const file of [
    'app/(tabs)/quran.tsx', 'src/features/quran/IlluminatedStudyReader.tsx',
    'src/features/quran/QuranText.tsx', 'src/features/quran/QuranTafsir.tsx',
    'src/features/quran/ListeningSanctuary.tsx', 'src/features/quran/immersive/StagingMushafReader.tsx',
  ]) {
    expect(readFileSync(file, 'utf8')).not.toMatch(/#(?:111312|F7F5F0|FFFFFF|1A1A1A)\b/i);
  }
});
