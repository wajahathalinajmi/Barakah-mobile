import React, { useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type TextProps, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette, spacing } from '@/theme/colors';
import { useApp } from '@/state/AppProvider';
import { sanctuaryStroke, typography, useSanctuaryTheme } from '@/features/sanctuary/material';
import { BackToTop, usePageScroll } from '@/components/ScrollTools';

export function useColors() {
  const { state } = useApp();
  const dark = state.appearance === 'dark';
  return {
    dark,
    background: dark ? palette.dark.background : palette.ivory,
    panel: dark ? palette.dark.panel : palette.paper,
    raised: dark ? palette.dark.raised : palette.wash,
    text: dark ? palette.dark.text : palette.ink,
    muted: dark ? palette.dark.muted : palette.muted,
    line: dark ? palette.dark.line : palette.line,
    accent: dark ? palette.dark.sage : palette.sage,
    sage: palette.sage,
    olive: palette.olive,
  };
}

export function Screen({ children, scroll = true, archival = false, style, ...props }: ViewProps & {
  scroll?: boolean; archival?: boolean;
}) {
  const c = useColors();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const pageScroll = usePageScroll(scrollRef);
  return <SafeAreaView {...props} edges={['top']} style={[
    styles.safe, archival ? undefined : { backgroundColor: c.background }, style,
  ]}>
    <SyncNotice archival={archival} />
    {scroll ? <>
      <ScrollView ref={scrollRef} onScroll={pageScroll.onScroll} scrollEventThrottle={100}
        keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>{children}</ScrollView>
      <BackToTop archival={archival} visible={pageScroll.showTop} onPress={pageScroll.top} />
    </> : children}
  </SafeAreaView>;
}

export function Title({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  const theme = useSanctuaryTheme();
  return <View style={styles.titleBlock}>
    {!!eyebrow && <Text style={[styles.eyebrow, { color: theme.secondary }]}>{eyebrow.toUpperCase()}</Text>}
    <Text accessibilityRole="header" style={[typography.editorial, styles.title, { color: theme.ink }]}>{title}</Text>
    {!!subtitle && <Text style={[typography.ui, styles.subtitle, { color: theme.secondary }]}>{subtitle}</Text>}
  </View>;
}

export function Label({ style, ...props }: TextProps) {
  const theme = useSanctuaryTheme();
  return <Text {...props} style={[typography.ui, { color: theme.ink, fontSize: 14 }, style]} />;
}

export function Button({ title, onPress, secondary = false, disabled = false, accessibilityLabel }: {
  title: string; onPress: () => void; secondary?: boolean; disabled?: boolean; accessibilityLabel?: string;
}) {
  const theme = useSanctuaryTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title}
    onPress={onPress} disabled={disabled} accessibilityState={{ disabled }}
    style={({ pressed }) => [styles.button, { backgroundColor: pressed ? theme.elevated : 'transparent' }]}>
    <Text style={[typography.ui, { color: disabled || secondary ? theme.secondary : theme.action,
      fontWeight: secondary ? '500' : '700', fontSize: 16, lineHeight: 24 }]}>{title}</Text>
  </Pressable>;
}

export function SyncNotice({ archival = false }: { archival?: boolean } = {}) {
  const { session, loading, syncStatus, syncError } = useApp();
  const c = useColors();
  const theme = useSanctuaryTheme();
  if (!session || loading || !syncStatus || syncStatus === 'idle') return null;
  const message = syncStatus === 'saving' ? 'Saving your changes…'
    : syncStatus === 'offline' ? 'Connection unavailable · Changes are waiting to sync.'
    : syncError || 'Sync needs attention. Keep your app data while this is resolved.';
  return <View accessibilityLiveRegion="polite" style={{
    paddingHorizontal: 18, paddingVertical: 8, borderBottomWidth: archival ? sanctuaryStroke : 1,
    borderColor: archival ? theme.hairline : c.line, backgroundColor: archival ? theme.elevated : c.raised,
  }}><Text style={{ fontFamily: 'AppBody', fontSize: 12, lineHeight: 18,
    color: archival ? theme.ink : c.text }}>{message}</Text></View>;
}

export function LoadingState({ label = 'Loading your space…' }: { label?: string }) {
  const c = useColors();
  return <View style={styles.loading}><ActivityIndicator color={c.accent} /><Text style={{ color: c.muted, marginTop: 12 }}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 72 },
  titleBlock: { marginBottom: spacing.lg },
  eyebrow: { fontFamily: 'AppBody', fontSize: 10, fontWeight: '700', letterSpacing: 1.1, marginBottom: 6 },
  title: { fontSize: 30, lineHeight: 36 },
  subtitle: { fontSize: 14, lineHeight: 21, marginTop: 5 },
  button: { minWidth: 48, minHeight: 48, paddingHorizontal: spacing.lg, justifyContent: 'center', alignItems: 'center' },
  loading: { flex: 1, minHeight: 220, alignItems: 'center', justifyContent: 'center' },
});
