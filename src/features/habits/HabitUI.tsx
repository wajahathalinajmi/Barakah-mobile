import React from 'react';
import { Pressable, Text, type TextProps, type ViewStyle } from 'react-native';
import { useColors } from '@/components/ui';

export function useHabitColors() {
  const c = useColors();
  return { ...c, text: c.dark ? '#E4EBE4' : '#24372F', muted: c.dark ? '#A5B1A6' : '#687265',
    line: c.dark ? '#2B372E' : '#EAECE5', icon: c.dark ? '#263329' : '#F0F3E9',
    iconInk: c.dark ? '#C2D1B7' : '#667D55', metadata: c.dark ? '#A5B1A6' : '#687265',
    name: c.dark ? '#E4EBE4' : '#304036', field: c.dark ? '#202B23' : '#FFFFFF',
    fieldLine: c.dark ? '#354338' : '#E5E8E1', reminder: c.dark ? '#263329' : '#F2F4EB',
    reminderInk: c.dark ? '#C2D1B7' : '#77866B', selected: c.dark ? '#39472D' : '#EDF2E8',
    selectedInk: c.dark ? '#D5E3B8' : '#34513D', secondary: c.dark ? '#263329' : '#F1F3EE' };
}
export function HabitText({ heading = false, style, ...props }: TextProps & { heading?: boolean }) {
  const c = useHabitColors();
  return <Text {...props} style={[{ fontFamily: heading ? 'HabitHeading' : 'HabitBody', fontSize: 12, lineHeight: 16, includeFontPadding: false, color: c.text }, style]} />;
}
export function HabitButton({ label, onPress, secondary = false, destructive = false, style }: {
  label: string; onPress: () => void; secondary?: boolean; destructive?: boolean; style?: ViewStyle;
}) {
  const c = useHabitColors();
  return <Pressable accessibilityRole="button" onPress={onPress} hitSlop={6} style={({ pressed }) => [{
    minHeight: 48, borderRadius: 7, paddingVertical: 10, paddingHorizontal: 14,
    alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start',
    backgroundColor: secondary ? c.secondary : destructive ? '#9A5144' : '#294A3B', opacity: pressed ? .82 : 1,
  }, style]}><HabitText style={{ fontSize: 11, lineHeight: 15.2, fontWeight: '600', color: secondary ? (c.dark ? '#C2D1B7' : '#687468') : '#FFFFFF' }}>{label}</HabitText></Pressable>;
}
export const habitCategories = ['Prayer', 'Qur’an', 'Dhikr', 'Character', 'Learning', 'Wellbeing', 'Giving'];
export const habitIcons = ['☾', '◉', '✦', '♡', '⌁', '☼', '✧', '❋', '⌂', '◌', '❀', '◈'];
