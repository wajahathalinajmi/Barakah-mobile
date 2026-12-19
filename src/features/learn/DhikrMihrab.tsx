import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { Skia } from '@shopify/react-native-skia';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { useSanctuaryTheme } from '@/features/sanctuary/material';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function DhikrMihrab({ progress }: { progress: number }) {
  const theme = useSanctuaryTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const fraction = useSharedValue(progress);
  const paths = useMemo(() => {
    const left = insets.left + 10;
    const right = width - insets.right - 10;
    const bottom = height - insets.bottom - 10;
    const crown = insets.top + 9;
    const center = (left + right) / 2;
    const shoulder = crown + 60;
    if (right - left < 60 || bottom - shoulder < 40) return [];
    return [left, right].flatMap(edge => {
      const direction = edge < center ? 1 : -1;
      const corner = edge + direction * 20;
      const bend = edge + (center - edge) * 0.58;
      const d = `M ${center} ${bottom} H ${corner} Q ${edge} ${bottom} ${edge} ${bottom - 20} V ${shoulder} C ${edge} ${crown + 19} ${bend} ${crown + 27} ${center} ${crown}`;
      const path = Skia.Path.MakeFromSVGString(d);
      const contour = path && Skia.ContourMeasureIter(path, false, 2).next();
      return contour ? [{ d, length: contour.length() }] : [];
    });
  }, [height, insets.bottom, insets.left, insets.right, insets.top, width]);

  useEffect(() => {
    fraction.value = reduced ? progress : withTiming(progress, { duration: 240 });
  }, [fraction, progress, reduced]);

  return <View pointerEvents="none" style={StyleSheet.absoluteFill}
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
    <Svg width="100%" height="100%">
      {paths.map(({ d, length }) => <Stroke key={d} d={d} length={length} fraction={fraction}
        muted={theme.inkMuted} gold={theme.goldPrimary} complete={progress >= 1} />)}
    </Svg>
  </View>;
}

function Stroke({ d, length, fraction, muted, gold, complete }: {
  d: string; length: number; fraction: ReturnType<typeof useSharedValue<number>>;
  muted: string; gold: string; complete: boolean;
}) {
  const animated = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - fraction.value),
    opacity: fraction.value > 0 ? 1 : 0,
  }));
  return <>
    <Path d={d} fill="none" stroke={muted} strokeOpacity={0.14} strokeWidth={1} strokeLinecap="round" />
    {complete && <AnimatedPath d={d} fill="none" stroke={gold} strokeOpacity={0.11} strokeWidth={4}
      strokeLinecap="round" strokeDasharray={[length, length]} animatedProps={animated} />}
    <AnimatedPath d={d} fill="none" stroke={gold} strokeWidth={1.5}
      strokeLinecap="round" strokeDasharray={[length, length]} animatedProps={animated} />
  </>;
}
