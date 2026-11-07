import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { WebText, useWebsiteColors } from '@/components/WebsiteUI';

export function HomeHeading({ title, subtitle, action, onAction }: { title: string; subtitle?: string; action?: string; onAction?: () => void }) {
  const c = useWebsiteColors();
  return <View style={styles.heading}><View style={{ flex: 1 }}><WebText heading accessibilityRole="header" style={{ fontSize: 14, lineHeight: 19.2, fontWeight: '700' }}>{title}</WebText>{!!subtitle && <WebText style={{ fontSize: 10, lineHeight: 14, marginTop: 4, color: c.muted }}>{subtitle}</WebText>}</View>{action && <Pressable accessibilityRole="button" accessibilityLabel={action.replace(' ↗', '')} onPress={onAction} hitSlop={8}><WebText style={{ fontSize: 11, lineHeight: 15.4, fontWeight: '600', color: c.dark ? '#C2D1B7' : '#5C775E' }}>{action}</WebText></Pressable>}</View>;
}

export function HomeProgress({ completed, total, today }: { completed: number; total: number; today: boolean }) {
  const c = useWebsiteColors();
  const percent = total ? Math.round(completed / total * 100) : 0;
  const backgroundColor = c.dark ? '#263329' : '#F2F3EC';
  const track = c.dark ? '#2B372E' : '#E0E5D9';
  const fill = c.dark ? '#A3BB8D' : '#82956D';
  return <View style={[styles.progress, { backgroundColor }]}>
    <View style={{ flex: 1 }}><View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}><WebText style={{ fontSize: 10, lineHeight: 14, color: c.dark ? c.muted : '#778177' }}>{today ? 'Today’s progress' : 'This day’s progress'}</WebText><WebText style={{ fontSize: 11, lineHeight: 15, fontWeight: '700', color: c.dark ? '#C2D1B7' : '#496650' }}>{completed} of {total} intentions</WebText></View><View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: total, now: completed }} style={{ height: 5, borderRadius: 8, overflow: 'hidden', backgroundColor: c.dark ? '#344234' : '#DFE4D8', marginTop: 8 }}><View style={{ height: 5, width: `${percent}%`, backgroundColor: fill }} /></View></View>
    <View style={{ width: 50, alignItems: 'center' }}><View style={{ width: 42, height: 42, borderRadius: 21, borderWidth: 4, borderColor: track, alignItems: 'center', justifyContent: 'center' }}>
      {Array.from({ length: Math.ceil(percent * .6) }, (_, i) => { const angle = (i * 6 - 90) * Math.PI / 180; return <View key={i} pointerEvents="none" style={{ position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: fill, transform: [{ translateX: Math.cos(angle) * 19 }, { translateY: Math.sin(angle) * 19 }] }} />; })}
      <WebText style={{ fontSize: 9, lineHeight: 12, fontWeight: '700', color: c.dark ? '#D2DFC4' : '#506650' }}>{percent}%</WebText>
    </View></View>
  </View>;
}

export function friendlyDay(date: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }): string {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day, 12).toLocaleDateString('en-GB', options);
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 27, marginBottom: 11 },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 18, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 8 },
  streak: { minHeight: 83, padding: 15, borderRadius: 11, marginBottom: 23, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
  streakIcon: { width: 35, height: 42, borderRadius: 21, backgroundColor: '#FFFFFF17', marginRight: 12, alignItems: 'center', justifyContent: 'center' },
});
