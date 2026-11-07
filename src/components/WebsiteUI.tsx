import React, { useRef } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View, type TextProps, type ViewProps, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { SyncNotice, useColors } from '@/components/ui';
import { BackToTop, usePageScroll } from '@/components/ScrollTools';

export function useWebsiteColors() {
  const c = useColors();
  return { ...c, text: c.dark ? '#E4EBE4' : '#24372F', muted: c.dark ? '#A5B1A6' : '#687265', line: c.dark ? '#2B372E' : '#EAECE5',
    field: c.dark ? '#202B23' : '#FFFFFF', fieldLine: c.dark ? '#354338' : '#E5E8E1',
    secondary: c.dark ? '#263329' : '#F1F3EE', secondaryInk: c.dark ? '#C2D1B7' : '#687468' };
}
export function WebText({ heading = false, style, ...props }: TextProps & { heading?: boolean }) {
  const c = useWebsiteColors();
  return <Text {...props} style={[{ fontFamily: heading ? 'WebsiteHeading' : 'WebsiteBody', fontSize: 12, lineHeight: 16, includeFontPadding: false, color: c.text }, style]} />;
}
export function WebScreen({ children, section, scrollKey, onSectionPress, dateLabel }: { children: React.ReactNode; section: string; scrollKey?: string; onSectionPress?: () => void; dateLabel?: string }) {
  const router = useRouter();
  const c = useWebsiteColors();
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null); const pageScroll = usePageScroll(scroll, scrollKey ?? section);
  const [loaded, error] = useFonts({ WebsiteBody: require('../../assets/fonts/DMSans.ttf'), WebsiteHeading: require('../../assets/fonts/Manrope.ttf') });
  if (!loaded && !error) return <SafeAreaView style={{ flex: 1, backgroundColor: c.background, justifyContent: 'center' }}><ActivityIndicator color={c.accent} /></SafeAreaView>;
  return <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.background }}>
    <SyncNotice/><ScrollView ref={scroll} onScroll={pageScroll.onScroll} scrollEventThrottle={100} key={scrollKey ?? section} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 72 }}>
      <View style={{ height: 54, borderBottomWidth: 1, borderColor: c.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Pressable disabled={!onSectionPress} onPress={onSectionPress} accessibilityRole={onSectionPress ? 'button' : undefined} accessibilityLabel={onSectionPress ? 'Back to Profile' : undefined} hitSlop={8}><WebText style={{ fontSize: 9, lineHeight: 13, letterSpacing: 1.2, fontWeight: '700', color: c.muted }}>YOUR SPACE  /  <WebText style={{ fontSize: 9, lineHeight: 13, fontWeight: '700', color: c.dark ? '#C2D1B7' : '#536255' }}>{section.toUpperCase()}</WebText></WebText></Pressable>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}><WebText style={{ fontSize: 10, color: c.dark ? c.muted : '#7E877E' }}>{dateLabel ?? new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</WebText>
          <Pressable accessibilityRole="button" accessibilityLabel="Go to Home" hitSlop={6} onPress={() => router.navigate('/(tabs)')} style={{ width: 32, height: 32, borderWidth: 1, borderColor: c.line, backgroundColor: c.field, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }}><WebText style={{ color: c.secondaryInk, fontSize: 15 }}>⌂</WebText></Pressable></View>
      </View><View style={{ paddingTop: 27 }}>{children}</View>
    </ScrollView>
    <BackToTop visible={pageScroll.showTop} onPress={pageScroll.top} />
  </SafeAreaView>;
}
export function WebTitle({ eyebrow, title, subtitle, highlight }: { eyebrow: string; title: string; subtitle: string; highlight?: string }) {
  const c = useWebsiteColors();
  const dot = title.endsWith('.');
  return <View style={{ marginBottom: 24 }}><WebText style={{ color: c.dark ? '#9BA995' : '#9DA297', fontSize: 9, lineHeight: 12, letterSpacing: 1.45, fontWeight: '700', marginBottom: 9 }}>{eyebrow.toUpperCase()}</WebText>
    <WebText heading accessibilityRole="header" style={{ fontSize: 25, lineHeight: 31.25, letterSpacing: -1.2, fontWeight: '700' }}>{highlight ? title.slice(0, title.indexOf(highlight)) : dot ? title.slice(0, -1) : title}{(highlight || dot) && <WebText heading style={{ fontSize: 25, lineHeight: 31.25, letterSpacing: -1.2, fontWeight: '700', color: '#9EAA74' }}>{highlight || '.'}</WebText>}</WebText>
    <WebText style={{ color: c.muted, marginTop: 7 }}>{subtitle}</WebText></View>;
}
export function WebPanel({ style, ...props }: ViewProps) { const c = useWebsiteColors(); return <View {...props} style={[{ borderWidth: 1, borderColor: c.line, borderRadius: 9, padding: 19, backgroundColor: c.panel }, style]} />; }
export function WebButton({ label, onPress, secondary, disabled, style, small }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; style?: ViewStyle; small?: boolean }) {
  const c = useWebsiteColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} hitSlop={6} style={({ pressed }) => [{ alignSelf: 'flex-start', minHeight: 48, paddingHorizontal: small ? 9 : 14, paddingVertical: small ? 7 : 10, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: secondary ? c.secondary : '#294A3B', opacity: disabled ? .5 : pressed ? .82 : 1 }, style]}><WebText style={{ fontSize: small ? 9 : 11, lineHeight: small ? 13 : 15, fontWeight: '600', textAlign: 'center', color: secondary ? c.secondaryInk : '#FFF' }}>{label}</WebText></Pressable>;
}
export function WebField(props: React.ComponentProps<typeof TextInput>) { const c = useWebsiteColors(); return <TextInput {...props} placeholderTextColor={c.muted} style={[{ minHeight: 48, borderWidth: 1, borderColor: c.fieldLine, borderRadius: 7, paddingHorizontal: 11, paddingVertical: 9, color: c.text, backgroundColor: c.field, fontFamily: 'WebsiteBody', fontSize: 12 }, props.style]} />; }

