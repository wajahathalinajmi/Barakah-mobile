import React, { useEffect, useState, type PropsWithChildren } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { ArchivalSurface } from './ArchivalSurface';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { editorialEase } from './motion';

export function EditorialExpandSheet({ children, open, onClose, title }: PropsWithChildren<{
  open: boolean; onClose: () => void; title: string;
}>) {
  const theme = useSanctuaryTheme();
  const { top } = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const lift = useSharedValue(18);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (open && !mounted) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    lift.value = withTiming(open ? 0 : 18, { duration: reduceMotion ? 0 : 340, easing: editorialEase });
    opacity.value = withTiming(Number(open), { duration: reduceMotion ? 0 : 280, easing: Easing.ease }, finished => {
      if (finished && !open) runOnJS(setMounted)(false);
    });
  }, [lift, mounted, opacity, open, reduceMotion]);

  const transition = useAnimatedStyle(() => ({
    opacity: opacity.value, transform: [{ translateY: lift.value }],
  }));

  return <Modal transparent visible={mounted} animationType="none" statusBarTranslucent
    navigationBarTranslucent onRequestClose={onClose}>
    <Animated.View style={[{ flex: 1 }, transition]} accessibilityViewIsModal>
      <ArchivalSurface elevated>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 22, paddingTop: Math.max(0, 50 - top), paddingBottom: 12, flexDirection: 'row',
            alignItems: 'center', borderBottomColor: theme.hairline, borderBottomWidth: sanctuaryStroke }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close editorial view" onPress={onClose}
              hitSlop={12} style={{ width: 64, paddingVertical: 4 }}>
              <Text style={[typography.ui, { color: theme.ink, fontSize: 13, fontWeight: '500', opacity: 0.78 }]}>← Back</Text>
            </Pressable>
            <Text accessibilityRole="header" style={[typography.ui, { flex: 1, textAlign: 'center',
              fontSize: 10, letterSpacing: 1.6, color: theme.gold, textTransform: 'uppercase' }]}>{title}</Text>
            <View style={{ width: 64 }} />
          </View>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{
            paddingTop: 22, paddingHorizontal: 26, paddingBottom: 36,
          }}>{children}</ScrollView>
        </SafeAreaView>
      </ArchivalSurface>
    </Animated.View>
  </Modal>;
}
