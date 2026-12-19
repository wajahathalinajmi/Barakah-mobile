import type { TextStyle } from 'react-native';

const dark = {
  bgBase: '#080C0B',
  bgGlowCenter: '#0F1816',
  inkPrimary: '#F2EFE9',
  inkTranslation: '#B8B4A8',
  inkMuted: '#7D8882',
  goldPrimary: '#C9A45C',
  goldText: '#B89652',
  goldAction: '#C9A45C',
  error: '#E9A69B',
  goldGlow: 'rgba(201, 164, 92, 0.14)',
  hairline: 'rgba(201, 164, 92, 0.18)',
  ribbon: 'rgba(242, 239, 233, 0.12)',
  ribbonEdge: 'rgba(242, 239, 233, 0.24)',
  wordHighlight: '#354333',
  grainOpacity: 0.032,
  grainBlend: 'overlay',
} as const;

const light = {
  bgBase: '#F6F1E7',
  bgGlowCenter: '#FBF8F1',
  inkPrimary: '#1C1915',
  inkTranslation: '#4A463E',
  inkMuted: '#8C8272',
  goldPrimary: '#9A7635',
  goldText: '#9A7635',
  goldAction: '#795820',
  error: '#963C32',
  goldGlow: 'rgba(154, 118, 53, 0.12)',
  hairline: 'rgba(154, 118, 53, 0.22)',
  ribbon: 'rgba(94, 75, 49, 0.12)',
  ribbonEdge: 'rgba(94, 75, 49, 0.23)',
  wordHighlight: '#E2D7BB',
  grainOpacity: 0.028,
  grainBlend: 'multiply',
} as const;

export const sanctuaryTokens = { dark, light } as const;

// Ellipse geometry and falloff from the Dhikr HTML ambient-light variables.
export const sanctuaryLighting = {
  light: {
    index: { center: '14%', ry: '46%', offsets: ['0%', '48%', '78%'],
      colors: ['rgba(154, 123, 62, 0.11)', 'rgba(235, 224, 200, 0.46)', 'transparent'] },
    canvas: { center: '46%', ry: '44%', offsets: ['0%', '50%', '80%'],
      colors: ['#EFE8DA', 'rgba(235, 216, 176, 0.36)', 'transparent'] },
  },
  dark: {
    index: { center: '14%', ry: '46%', offsets: ['0%', '48%', '78%'],
      colors: ['rgba(200, 169, 106, 0.10)', 'rgba(20, 46, 38, 0.42)', 'transparent'] },
    canvas: { center: '46%', ry: '44%', offsets: ['0%', '48%', '80%'],
      colors: ['#111915', 'rgba(18, 42, 34, 0.46)', 'transparent'] },
  },
} as const;

export const silkAccent = {
  highlight: '#E5C98B',
  bronze: '#8A6A2F',
  stops: [0, 0.32, 0.78, 1],
} as const;

export const arabicFontAsset = 'Amiri-Regular.ttf';

export const arabicTypography = {
  fontFamily: 'Amiri',
  textAlign: 'right',
  writingDirection: 'rtl',
} satisfies TextStyle;

export const sanctuaryTypography = {
  ui: { fontFamily: 'AppBody', fontVariant: ['tabular-nums'] },
  editorial: { fontFamily: 'Newsreader' },
  editorialItalic: { fontFamily: 'NewsreaderItalic' },
  arabic: arabicTypography,
} satisfies Record<string, TextStyle>;

export const sanctuaryFonts = {
  [arabicTypography.fontFamily]: require('../../modules/barakah-quran-text/android/src/main/assets/barakah-quran/Amiri-Regular.ttf'),
  AmiriBold: require('../../assets/fonts/Amiri-Bold.ttf'),
  AmiriItalic: require('../../assets/fonts/Amiri-Italic.ttf'),
  [sanctuaryTypography.ui.fontFamily]: require('../../assets/fonts/DMSans.ttf'),
  [sanctuaryTypography.editorial.fontFamily]: require('../../assets/fonts/Newsreader.ttf'),
  [sanctuaryTypography.editorialItalic.fontFamily]: require('../../assets/fonts/Newsreader-Italic.ttf'),
};
