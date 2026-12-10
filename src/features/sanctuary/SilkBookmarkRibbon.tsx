import React, { useEffect } from 'react';
import { Platform, Pressable } from 'react-native';
import { Canvas, Group, Path } from '@shopify/react-native-skia';
import Animated, {
  cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming,
} from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { useSanctuaryTheme } from './material';
import { editorialEase } from './motion';
import { sanctuaryHaptic } from './haptics';

const swallowtail = 'M 0.5 0 L 13.5 0 L 13.5 76 L 7 66 L 0.5 76 Z';
const indexTick = 'M0 0h8v12L4 9.2 0 12V0z';
const stretchEase = Easing.bezier(0.22, 1.25, 0.36, 1);
const breathEase = Easing.bezier(0.42, 0, 0.58, 1);

export function SilkBookmarkRibbon({ saved, onToggle }: { saved: boolean; onToggle: () => void }) {
  const theme = useSanctuaryTheme();
  const reduced = useReducedMotion();
  const height = useSharedValue(saved ? 1 : 56 / 70);
  const tug = useSharedValue(0);
  const stretch = useSharedValue(1);
  const breath = useSharedValue(0);

  useEffect(() => {
    height.value = withTiming(saved ? 1 : 56 / 70, { duration: reduced ? 0 : 380, easing: stretchEase });
  }, [height, reduced, saved]);

  useEffect(() => {
    breath.value = reduced ? 0 : withRepeat(withTiming(1, { duration: 2200, easing: breathEase }), -1, true);
    return () => cancelAnimation(breath);
  }, [breath, reduced]);

  const motion = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${breath.value}deg` },
      { translateY: tug.value + 1.4 * breath.value },
      { scaleY: height.value * stretch.value },
    ],
  }));

  function pull() {
    sanctuaryHaptic('selection');
    if (!reduced) {
      const segment = (to: number, duration: number) => withTiming(to, { duration, easing: editorialEase });
      breath.value = 0;
      breath.value = withDelay(460, withRepeat(withTiming(1, { duration: 2200, easing: breathEase }), -1, true));
      tug.value = withSequence(segment(8, 161), segment(-2, 161), segment(0, 138));
      stretch.value = withSequence(segment(1.08, 161), segment(0.97, 161), segment(1, 138));
    }
    onToggle();
  }

  return <Pressable
    accessibilityRole="button" accessibilityLabel={saved ? 'Remove bookmark' : 'Bookmark'}
    accessibilityState={{ selected: saved }} onPress={pull}
    style={{ position: 'absolute', top: 0, right: 19, width: 44, height: 84, alignItems: 'center', zIndex: 1 }}
  >
    <Animated.View pointerEvents="none" style={[{ transformOrigin: 'top center' }, motion]}>
      {Platform.OS === 'web' ? React.createElement('svg', {
        width: 15, height: 70, viewBox: '0 0 14 78', preserveAspectRatio: 'none', 'aria-hidden': true,
      }, React.createElement('path', {
        d: swallowtail, fill: saved ? theme.gold : theme.ribbon,
        stroke: saved ? theme.gold : theme.ribbonEdge, strokeWidth: 0.8,
      })) : <Canvas style={{ width: 15, height: 70 }}>
        <Group transform={[{ scaleX: 15 / 14 }, { scaleY: 70 / 78 }]}>
          <Path path={swallowtail} color={saved ? theme.gold : theme.ribbon} />
          <Path path={swallowtail} color={saved ? theme.gold : theme.ribbonEdge} style="stroke" strokeWidth={0.8} />
        </Group>
      </Canvas>}
    </Animated.View>
  </Pressable>;
}

export function SilkBookmarkTick() {
  const theme = useSanctuaryTheme();
  if (Platform.OS === 'web') return React.createElement('svg', {
    width: 8, height: 12, viewBox: '0 0 8 12', 'aria-hidden': true,
  }, React.createElement('path', { d: indexTick, fill: theme.gold }));
  return <Canvas style={{ width: 8, height: 12 }}><Path path={indexTick} color={theme.gold} /></Canvas>;
}
