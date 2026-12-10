import React from 'react';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArchivalSurface } from '@/features/sanctuary/ArchivalSurface';
import { sanctuaryStroke, typography, useSanctuaryTheme } from '@/features/sanctuary/material';

export default function More() {
  const theme = useSanctuaryTheme();
  const router = useRouter();
  const destinations = [
    ['Hadith', () => router.navigate({ pathname: '/learn', params: { section: 'hadith', entry: String(Date.now()) } })],
    ['Rewards', () => router.navigate('/rewards')],
    ['Profile', () => router.navigate('/profile')],
    ...(__DEV__ ? [
      ['Component playground', () => router.push('/sanctuary-evidence')],
    ] as const : []),
    ...(process.env.EXPO_PUBLIC_SANCTUARY_EVIDENCE === '1' ? [
      ['Gate 01 preview · light', () => router.push({ pathname: '/sanctuary-evidence', params: { paper: 'light' } })],
      ['Gate 01 preview · dark', () => router.push({ pathname: '/sanctuary-evidence', params: { paper: 'dark' } })],
    ] as const : []),
  ] as const;

  return <ArchivalSurface>
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingTop: 10, paddingHorizontal: 24 }}>
        <Text accessibilityRole="header" style={[typography.editorial, {
          fontSize: 29, lineHeight: 34.22, letterSpacing: -0.29, color: theme.ink, marginBottom: 14,
        }]}>More</Text>
        {destinations.map(([label, open]) => <Pressable key={label} accessibilityRole="button" onPress={open}
          style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center',
            justifyContent: 'space-between', borderBottomColor: theme.hairline, borderBottomWidth: sanctuaryStroke,
            opacity: pressed ? 0.65 : 1 })}>
          <Text style={[typography.editorial, { fontSize: 19, color: theme.ink }]}>{label}</Text>
          <Text accessibilityElementsHidden importantForAccessibility="no" style={{ color: theme.gold }}>→</Text>
        </Pressable>)}
      </ScrollView>
    </SafeAreaView>
  </ArchivalSurface>;
}
