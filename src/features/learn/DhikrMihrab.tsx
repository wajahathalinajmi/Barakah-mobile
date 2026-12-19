import React, { useEffect, useId, useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutRectangle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, G, Mask, Path, Rect } from 'react-native-svg';
import { Skia } from '@shopify/react-native-skia';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { useSanctuaryTheme } from '@/features/sanctuary/material';

const AnimatedPath = Animated.createAnimatedComponent(Path);

export function DhikrMihrab({ progress, headerButton }: { progress: number; headerButton?: LayoutRectangle }) {
  const theme = useSanctuaryTheme();
  const insets = useSafeAreaInsets();
  const reduced = useReducedMotion();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const fraction = useSharedValue(progress);
  const widthInFrame = width - insets.left - insets.right - 28;
  const heightInFrame = height - insets.bottom - 28;
  const maskId = useId().replace(/[^\w-]/g, '');
  const paths = useMemo(() => [
    // barakah_dhikr_adhkar_visual_anchor_comparison.html, perimeter-mihrab-svg.
    'M 172 794 L 32 794 Q 4 794 4 766 L 4 86 Q 4 38 78 24 Q 140 14 172 2',
    'M 172 794 L 312 794 Q 340 794 340 766 L 340 86 Q 340 38 266 24 Q 204 14 172 2',
  ].flatMap(d => {
    const path = Skia.Path.MakeFromSVGString(d);
    const contour = path && Skia.ContourMeasureIter(path, false, 2).next();
    return contour ? [{ d, length: contour.length() }] : [];
  }), []);

  useEffect(() => {
    fraction.value = reduced ? progress : withTiming(progress, { duration: 240 });
  }, [fraction, progress, reduced]);

  return <View pointerEvents="none" style={StyleSheet.absoluteFill}
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
    {widthInFrame > 0 && heightInFrame > 0 && <Svg
      style={{ position: 'absolute', left: insets.left + 14, top: 14 }}
      width={widthInFrame} height={heightInFrame} viewBox="0 0 344 798" preserveAspectRatio="none">
      <Defs>
        <Mask id={maskId} maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" x={0} y={0} width={344} height={798}>
          <Rect width={344} height={798} fill="white" />
          {headerButton && <Rect
            x={(headerButton.x - 14) * 344 / widthInFrame}
            y={(insets.top + headerButton.y - 14) * 798 / heightInFrame}
            width={headerButton.width * 344 / widthInFrame} height={headerButton.height * 798 / heightInFrame} fill="black" />}
          {/* SilkBookmarkRibbon is a 15dp glyph centered in a 48dp target, 17dp from the safe right edge. */}
          <Rect x={344 - (17 + 24 + 8 - 14) * 344 / widthInFrame}
            y={Math.max(0, insets.top - 14) * 798 / heightInFrame}
            width={16 * 344 / widthInFrame} height={70 * 798 / heightInFrame} fill="black" />
        </Mask>
      </Defs>
      <G mask={`url(#${maskId})`}>
      {paths.map(({ d, length }) => <Stroke key={d} d={d} length={length} fraction={fraction}
        muted={theme.inkMuted} gold={theme.goldPrimary} complete={progress >= 1} />)}
      </G>
    </Svg>}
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
