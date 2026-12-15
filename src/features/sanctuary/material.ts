import { StyleSheet } from 'react-native';
import { createContext, useContext } from 'react';
import { useApp } from '@/state/AppProvider';
import { sanctuaryTokens } from '@/theme/sanctuaryTokens';

export { sanctuaryFonts, sanctuaryTypography as typography } from '@/theme/sanctuaryTokens';

// The existing Sanctuary controls use these semantic aliases. All colors come
// directly from the locked palette so the aliases cannot introduce overrides.
function themeRoles<T extends typeof sanctuaryTokens.dark | typeof sanctuaryTokens.light>(tokens: T) {
  return {
    ...tokens,
    background: tokens.bgBase,
    elevated: tokens.bgGlowCenter,
    ink: tokens.inkPrimary,
    secondary: tokens.inkTranslation,
    muted: tokens.inkMuted,
    gold: tokens.goldPrimary,
    action: tokens.goldAction,
  };
}
export const sanctuaryThemes = {
  dark: themeRoles(sanctuaryTokens.dark),
  light: themeRoles(sanctuaryTokens.light),
};

export const PreviewAppearance = createContext<'light' | 'dark' | undefined>(undefined);

export function useSanctuaryTheme() {
  const preview = useContext(PreviewAppearance);
  const { state } = useApp();
  return sanctuaryThemes[preview ?? (state?.appearance === 'light' ? 'light' : 'dark')];
}

export const sanctuaryStroke = Math.max(0.75, StyleSheet.hairlineWidth);
