import { StyleSheet, type TextStyle } from 'react-native';
import { createContext, useContext } from 'react';
import { useApp } from '@/state/AppProvider';

export const sanctuaryThemes = {
  dark: {
    background: '#0B1210', elevated: '#111B17', ink: '#ECE7DC',
    secondary: '#9AA6A0', muted: '#5F6D67', gold: '#C9A45C', action: '#C9A45C', error: '#E9A69B',
    goldGlow: 'rgba(201, 164, 92, 0.14)', hairline: 'rgba(201, 164, 92, 0.18)',
    ribbon: 'rgba(242, 236, 225, 0.15)', ribbonEdge: 'rgba(242, 236, 225, 0.28)',
    grainOpacity: 0.032, grainBlend: 'overlay',
  },
  light: {
    background: '#F6F2E9', elevated: '#EFE9DC', ink: '#1C1F1D',
    secondary: '#565E58', muted: '#8E928C', gold: '#9A7635', action: '#795820', error: '#963C32',
    goldGlow: 'rgba(154, 118, 53, 0.12)', hairline: 'rgba(154, 118, 53, 0.22)',
    ribbon: 'rgba(28, 26, 23, 0.12)', ribbonEdge: 'rgba(28, 26, 23, 0.24)',
    grainOpacity: 0.028, grainBlend: 'softLight',
  },
} as const;

export const PreviewAppearance = createContext<'light' | 'dark' | undefined>(undefined);

export function useSanctuaryTheme() {
  const preview = useContext(PreviewAppearance);
  const { state } = useApp();
  return sanctuaryThemes[preview ?? (state?.appearance === 'light' ? 'light' : 'dark')];
}

export const sanctuaryFonts = {
  Amiri: require('../../../assets/fonts/Amiri-Regular.ttf'),
  AmiriBold: require('../../../assets/fonts/Amiri-Bold.ttf'),
  AmiriItalic: require('../../../assets/fonts/Amiri-Italic.ttf'),
  Newsreader: require('../../../assets/fonts/Newsreader.ttf'),
  NewsreaderItalic: require('../../../assets/fonts/Newsreader-Italic.ttf'),
};

export const typography = {
  ui: { fontFamily: 'AppBody', fontVariant: ['tabular-nums'] },
  editorial: { fontFamily: 'Newsreader' },
  editorialItalic: { fontFamily: 'NewsreaderItalic' },
  arabic: { fontFamily: 'Amiri', textAlign: 'right', writingDirection: 'rtl' },
} satisfies Record<string, TextStyle>;

// Keep the fractional vector stroke on dense displays and a physical pixel on mdpi.
export const sanctuaryStroke = Math.max(0.75, StyleSheet.hairlineWidth);
