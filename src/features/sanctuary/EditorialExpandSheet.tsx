import React, { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, Modal, Pressable, ScrollView, Text, View, findNodeHandle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { ArchivalSurface } from './ArchivalSurface';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { editorialEase } from './motion';

export function EditorialExpandSheet({ children, open, onClose, onClosed, title }: PropsWithChildren<{
  open: boolean; onClose: () => void; onClosed: () => void; title: string;
}>) {
  const theme = useSanctuaryTheme();
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const openRef = useRef(open);
  const heading = useRef<React.ComponentRef<typeof Text>>(null);
  const lift = useSharedValue(18);
  const opacity = useSharedValue(0);

  useEffect(() => {
    openRef.current = open;
    if (open && !mounted) {
      setMounted(true);
      return;
    }
    if (!mounted) return;
    const duration = reduceMotion ? 0 : open ? 320 : 220;
    const finishClose = () => {
      if (openRef.current) return;
      setMounted(false);
      onClosed();
    };
    lift.value = withTiming(open ? 0 : 18, { duration, easing: editorialEase });
    opacity.value = withTiming(Number(open), { duration, easing: editorialEase }, finished => {
      if (finished && !open) runOnJS(finishClose)();
    });
  }, [lift, mounted, onClosed, open, opacity, reduceMotion]);

  const transition = useAnimatedStyle(() => ({
    opacity: opacity.value, transform: [{ translateY: lift.value }],
  }));

  return <Modal transparent visible={mounted} animationType="none" statusBarTranslucent
    navigationBarTranslucent onRequestClose={onClose} onShow={() => {
      const handle = findNodeHandle(heading.current);
      if (typeof handle === 'number') AccessibilityInfo.setAccessibilityFocus(handle);
    }}>
    <Animated.View style={[{ flex: 1 }, transition]} accessibilityViewIsModal>
      <ArchivalSurface elevated>
        <SafeAreaView style={{ flex: 1 }}>
          <View style={{ paddingHorizontal: 16, paddingVertical: 8, gap: 8, flexDirection: 'row',
            alignItems: 'center', borderBottomColor: theme.hairline, borderBottomWidth: sanctuaryStroke }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close editorial view" onPress={onClose}
              style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
              <Text style={[typography.ui, { color: theme.action, fontSize: 16, lineHeight: 24 }]}>← Back</Text>
            </Pressable>
            <Text ref={heading} accessibilityRole="header" accessible style={[typography.editorial, {
              flex: 1, fontSize: 23, lineHeight: 30, color: theme.ink,
            }]}>{title}</Text>
          </View>
          <ScrollView contentContainerStyle={{
            width: '100%', maxWidth: 624, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 24, paddingBottom: 36,
          }}>{children}</ScrollView>
        </SafeAreaView>
      </ArchivalSurface>
    </Animated.View>
  </Modal>;
}
