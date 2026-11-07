import { useColors } from '@/components/ui';

// Quran-specific colors mirror the website reader without changing other screens.
export function useQuranColors() {
  const colors = useColors();
  return { ...colors, text: colors.dark ? '#E4EBE4' : colors.text, muted: colors.dark ? '#A2AFA3' : colors.muted, line: colors.dark ? '#2B372E' : colors.line };
}
