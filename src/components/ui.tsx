import React, { useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextProps, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette, radius, spacing } from '@/theme/colors';
import { useApp } from '@/state/AppProvider';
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

export function Screen({ children, scroll = true, style, ...props }: ViewProps & { scroll?: boolean }) {
  const c = useColors();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null); const pageScroll = usePageScroll(scrollRef);
  return <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: c.background }, style]}>
    <SyncNotice/>{scroll ? <><ScrollView ref={scrollRef} onScroll={pageScroll.onScroll} scrollEventThrottle={100} keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: 72 }]} showsVerticalScrollIndicator={false}>{children}</ScrollView><BackToTop visible={pageScroll.showTop} onPress={pageScroll.top} /></> : children}
  </SafeAreaView>;
}

export function Title({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  const c = useColors();
  return <View style={styles.titleBlock}>
    {!!eyebrow && <Text style={[styles.eyebrow, { color: c.muted }]}>{eyebrow.toUpperCase()}</Text>}
    <Text accessibilityRole="header" style={[styles.title, { color: c.text }]}>{title}</Text>
    {!!subtitle && <Text style={[styles.subtitle, { color: c.muted }]}>{subtitle}</Text>}
  </View>;
}

export function Card({ children, style, ...props }: ViewProps) {
  const c = useColors();
  return <View {...props} style={[styles.card, { backgroundColor: c.panel, borderColor: c.line }, style]}>{children}</View>;
}

export function Label({ children, style, ...props }: TextProps) {
  const c = useColors();
  return <Text {...props} style={[{ color: c.text, fontFamily: 'AppBody', fontSize: 14 }, style]}>{children}</Text>;
}

export function Button({ title, onPress, secondary = false, disabled = false, accessibilityLabel }: { title: string; onPress: () => void; secondary?: boolean; disabled?: boolean; accessibilityLabel?: string }) {
  const c = useColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? title} onPress={onPress} disabled={disabled} accessibilityState={{disabled}} style={({ pressed }) => [styles.button, { backgroundColor: secondary ? c.raised : c.sage, opacity: disabled ? 0.5 : pressed ? 0.82 : 1 }, secondary && { borderColor: c.line, borderWidth: 1 }]}>
    <Text style={{ color: secondary ? c.text : '#F7F7F0', fontFamily: 'AppBody', fontWeight: '700', fontSize: 14 }}>{title}</Text>
  </Pressable>;
}

export function Field(props: React.ComponentProps<typeof TextInput>) {
  const c = useColors();
  return <TextInput placeholderTextColor={c.muted} {...props} style={[styles.field, { backgroundColor: c.panel, color: c.text, borderColor: c.line }, props.style]} />;
}

export function SyncNotice() {
  const {session,loading,syncStatus,syncError}=useApp(); const c=useColors();
  if(!session||loading||!syncStatus||syncStatus==='idle')return null;
  const message=syncStatus==='saving'?'Saving your changes…':syncStatus==='offline'?'Connection unavailable · Changes are waiting to sync.':syncError||'Sync needs attention. Keep your app data while this is resolved.';
  return <View accessibilityLiveRegion="polite" style={{paddingHorizontal:18,paddingVertical:8,borderBottomWidth:1,borderColor:c.line,backgroundColor:c.raised}}><Text style={{fontFamily:'AppBody',fontSize:12,lineHeight:18,color:c.text}}>{message}</Text></View>;
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  const c = useColors();
  return <View style={styles.sectionRow}><Text accessibilityRole="header" style={[styles.sectionTitle, { color: c.text }]}>{children}</Text>{action}</View>;
}

export function LoadingState({ label = 'Loading your space…' }: { label?: string }) {
  const c = useColors();
  return <View style={styles.loading}><ActivityIndicator color={c.accent} /><Text style={{ color: c.muted, marginTop: 12 }}>{label}</Text></View>;
}

export const ui = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center' }, divider: { height: 1 }, spacer: { height: spacing.lg }, muted: { color: palette.muted }, chip: { borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 }, });

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 34 },
  titleBlock: { marginBottom: spacing.lg },
  eyebrow: { fontFamily: 'AppBody', fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 6 },
  title: { fontFamily: 'AppHeading', fontSize: 25, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { fontFamily: 'AppBody', fontSize: 14, lineHeight: 21, marginTop: 5 },
  card: { borderWidth: 1, borderRadius: 9, padding: 14, marginBottom: 13 },
  button: { minHeight: 48, borderRadius: 7, paddingHorizontal: spacing.lg, justifyContent: 'center', alignItems: 'center' },
  field: { fontFamily: 'AppBody', minHeight: 48, borderWidth: 1, borderRadius: 7, paddingHorizontal: 11, fontSize: 14, marginTop: 6, marginBottom: 12 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  loading: { flex: 1, minHeight: 220, alignItems: 'center', justifyContent: 'center' },
});
