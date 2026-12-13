import React, { useEffect } from 'react';
import { Platform, Pressable } from 'react-native';
import { Canvas, Group, Path } from '@shopify/react-native-skia';
import Animated, {
  useAnimatedStyle, useSharedValue, withSequence, withTiming,
} from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { sanctuaryStroke, useSanctuaryTheme } from './material';
import { editorialEase } from './motion';

const swallowtail = 'M 0.5 0 L 13.5 0 L 13.5 76 L 7 66 L 0.5 76 Z';
const indexTick = 'M0 0h8v12L4 9.2 0 12V0z';
export function SilkBookmarkRibbon({ saved, onToggle }: { saved: boolean; onToggle: () => void }) {
  const theme = useSanctuaryTheme();
  const reduced = useReducedMotion();
  const height = useSharedValue(saved ? 70 : 56);

  useEffect(() => {
    const target = saved ? 70 : 56;
    if (reduced) {
      height.value = target;
      return;
    }
    height.value = saved
      ? withSequence(
        withTiming(72, { duration: 300, easing: editorialEase }),
        withTiming(target, { duration: 80, easing: editorialEase }),
      )
      : withTiming(target, { duration: 240, easing: editorialEase });
  }, [height, reduced, saved]);

  const motion = useAnimatedStyle(() => ({ transform: [{ scaleY: height.value / 70 }] }));

  return <Pressable
    accessibilityRole="button" accessibilityLabel={saved ? 'Remove bookmark' : 'Bookmark'}
    accessibilityState={{ selected: saved }} onPress={onToggle}
    style={{ position: 'absolute', top: 0, right: 17, width: 48, height: 84, alignItems: 'center', zIndex: 1 }}
  >
    <Animated.View pointerEvents="none" style={[{ transformOrigin: 'top center' }, motion]}>
      {Platform.OS === 'web' ? React.createElement('svg', {
        width: 15, height: 70, viewBox: '0 0 14 78', preserveAspectRatio: 'none', 'aria-hidden': true,
      }, React.createElement('path', {
        d: swallowtail, fill: saved ? theme.gold : theme.ribbon,
        stroke: saved ? theme.gold : theme.action, strokeWidth: sanctuaryStroke,
      })) : <Canvas style={{ width: 15, height: 70 }}>
        <Group transform={[{ scaleX: 15 / 14 }, { scaleY: 70 / 78 }]}>
          <Path path={swallowtail} color={saved ? theme.gold : theme.ribbon} />
          <Path path={swallowtail} color={saved ? theme.gold : theme.action} style="stroke" strokeWidth={sanctuaryStroke} />
        </Group>
      </Canvas>}
    </Animated.View>
  </Pressable>;
}

export function SilkBookmarkTick({ color }: { color?: string } = {}) {
  const theme = useSanctuaryTheme();
  if (Platform.OS === 'web') return React.createElement('svg', {
    width: 8, height: 12, viewBox: '0 0 8 12', 'aria-hidden': true,
  }, React.createElement('path', { d: indexTick, fill: color ?? theme.gold }));
  return <Canvas style={{ width: 8, height: 12 }}><Path path={indexTick} color={color ?? theme.gold} /></Canvas>;
}
