import React, { useState } from 'react';
import { Tabs, useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Keyboard } from 'react-native';
import { ThemeProvider, useTheme } from 'expo-router/react-navigation';
import { SanctuarySurface } from '@/features/sanctuary/SanctuarySurface';
import { HairlineCradle } from '@/features/sanctuary/HairlineCradle';
import { IndexNavigation, type ReaderCanvas } from '@/features/quran/IndexNavigation';
import { sanctuaryHaptic } from '@/features/sanctuary/haptics';

const destinations = [
  { id: 'index', icon: 'home', label: 'Home' },
  { id: 'quran', icon: 'quran', label: 'Quran' },
  { id: 'listen', icon: 'listen', label: 'Listen' },
  { id: 'learn', icon: 'dhikr', label: 'Dhikr' },
  { id: 'more', icon: 'more', label: 'More' },
] as const;

export function BottomPanel({ state, emitter, navigateToTab, insets, readerOpen = false, fullBleedReader = false }: BottomTabBarProps & { readerOpen?: boolean; fullBleedReader?: boolean }) {
  const router = useRouter();
  const route = state.routes[state.index];
  const section = (route?.params as { section?: string } | undefined)?.section;
  const selected = route?.name === 'learn' && section !== 'dhikr'
    ? 'more' : destinations.some(tab => tab.id === route?.name) ? route.name : 'more';
  if (route?.name === 'listen' || (route?.name === 'quran' && fullBleedReader)) return null;

  return <HairlineCradle refined transparent={selected === 'learn'} quietIndex={selected === 'quran' && !readerOpen} selected={selected} insets={insets} tabs={destinations.map(tab => {
    const key = state.routes.find(candidate => candidate.name === tab.id)?.key;
    return {
      ...tab,
      press: () => {
        if (!key) return;
        Keyboard.dismiss();
        const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
        if (event.defaultPrevented) return;
        if (tab.id !== selected) sanctuaryHaptic('selection');
        if (tab.id === 'learn') {
          if (selected !== 'learn') router.navigate({ pathname: '/learn', params: { section: 'dhikr', entry: String(Date.now()) } });
        } else if (key !== route?.key) {
          navigateToTab(key);
        }
      },
      longPress: key ? () => emitter.emit({ type: 'tabLongPress', target: key }) : undefined,
    };
  })} />;
}

export default function TabLayout() {
  const [readerCanvas, setReaderCanvas] = useState<ReaderCanvas>(null);
  const theme = useTheme();
  const transparentTheme = { ...theme, colors: { ...theme.colors, background: 'transparent' } };
  return <IndexNavigation.Provider value={setReaderCanvas}><SanctuarySurface lighting="index">
    <ThemeProvider value={transparentTheme}><Tabs
    tabBar={(props: BottomTabBarProps) => <BottomPanel {...props} readerOpen={readerCanvas !== null} fullBleedReader={readerCanvas !== null} />}
    backBehavior="history" screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.colors.background } }}
  >
    <Tabs.Screen name="index" options={{ title: 'Home' }} />
    <Tabs.Screen name="quran" options={{ title: 'Quran' }} />
    <Tabs.Screen name="listen" options={{ title: 'Listen' }} />
    <Tabs.Screen name="learn" options={{ title: 'Dhikr', sceneStyle: { backgroundColor: 'transparent' } }} />
    <Tabs.Screen name="more" options={{ title: 'More' }} />
    <Tabs.Screen name="rewards" options={{ href: null }} />
    <Tabs.Screen name="profile" options={{ href: null }} />
  </Tabs></ThemeProvider></SanctuarySurface></IndexNavigation.Provider>;
}
