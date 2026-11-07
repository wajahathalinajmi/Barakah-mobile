import React from 'react';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Keyboard, Pressable, Text, View, Image } from 'react-native';
import { homeIcons } from '@/features/home/homeAssets';
import { homeTheme } from '@/features/home/homeTheme';
import { useColors } from '@/components/ui';

const tabIcons = { index: 'home', quran: 'book', learn: 'learn', rewards: 'trophy', profile: 'profile' } as const;

export function BottomPanel({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const baseline = useColors(); const isHome = state.routes[state.index]?.name === 'index'; const h = homeTheme(baseline.dark); const c = isHome ? { ...baseline, panel:h.panel, line:h.border, accent:h.dark?h.accent:h.forest, muted:h.muted } : baseline;
  return <View style={{ backgroundColor: isHome ? h.background : c.dark ? '#19221C' : '#F8F9F3', borderTopWidth: 1, borderColor: c.line, paddingTop: 5, paddingBottom: Math.max(5, insets.bottom), paddingLeft: Math.max(8, insets.left), paddingRight: Math.max(8, insets.right) }}><View style={{ flexDirection: 'row', gap: 3 }}>
    {state.routes.map((route, index) => {
      const focused = index === state.index; const options = descriptors[route.key].options; const color = focused ? c.accent : c.muted;
      return <Pressable key={route.key} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={options.tabBarAccessibilityLabel ?? options.title ?? route.name} onPress={() => {
        Keyboard.dismiss(); const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (!focused && !event.defaultPrevented) navigateToTab(route.key);
      }} onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })} style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: 53, borderRadius: 9, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 3, backgroundColor: focused ? c.dark ? '#263329' : '#E5EADD' : 'transparent', opacity: pressed ? .8 : 1 })}>
        <Image accessible={false} source={homeIcons[tabIcons[route.name as keyof typeof tabIcons] ?? 'home'][c.dark?'dark':'light']} style={{width:20,height:20,tintColor:focused?h.icon:h.muted}}/><Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ color, fontSize: 9, lineHeight: 13, fontWeight: '600', textAlign: 'center' }}>{options.title ?? route.name}</Text>
      </Pressable>;
    })}
  </View></View>;
}

export default function TabLayout() {
  return <Tabs tabBar={(props: BottomTabBarProps) => <BottomPanel {...props} />} screenOptions={{ headerShown: false }}>
    <Tabs.Screen name="index" options={{ title: 'Home' }} />
    <Tabs.Screen name="quran" options={{ title: 'Qur’an' }} />
    <Tabs.Screen name="learn" options={{ title: 'Learn', tabBarAccessibilityLabel: 'Learn & Remember' }} />
    <Tabs.Screen name="rewards" options={{ title: 'Rewards' }} />
    <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
  </Tabs>;
}

