import { sanctuaryThemes, useSanctuaryTheme } from '@/features/sanctuary/material';

export function useQuranColors() {
  const theme = useSanctuaryTheme();
  return {
    dark: theme === sanctuaryThemes.dark,
    background: theme.background,
    panel: theme.elevated,
    text: theme.ink,
    muted: theme.secondary,
    line: theme.hairline,
    accent: theme.action,
    error: theme.error,
  };
}
