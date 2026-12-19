import React, { useEffect } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Canvas, Circle, Group, Path } from '@shopify/react-native-skia';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { useSanctuaryTheme } from '@/features/sanctuary/material';

export function MihrabProgress({ width, height, progress }: { width: number; height: number; progress: number }) {
  const theme = useSanctuaryTheme();
  const reducedMotion = useReducedMotion();
  const fill = useSharedValue(progress);
  useEffect(() => {
    fill.value = reducedMotion ? progress : withTiming(progress, { duration: 220 });
  }, [fill, progress, reducedMotion]);

  if (width < 70 || height < 120) return null;
  const center = width / 2;
  const bottom = height - 2;
  const paths = [
    `M${center} ${bottom} H32 Q4 ${bottom} 4 ${bottom - 28} V86 Q4 38 ${width * .23} 24 Q${width * .41} 14 ${center} 2`,
    `M${center} ${bottom} H${width - 32} Q${width - 4} ${bottom} ${width - 4} ${bottom - 28} V86 Q${width - 4} 38 ${width * .77} 24 Q${width * .59} 14 ${center} 2`,
  ];
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    style={StyleSheet.absoluteFill}>
    {Platform.OS === 'web' ? React.createElement('svg', { width, height, 'aria-hidden': true },
      ...paths.flatMap(path => [
        React.createElement('path', { key: path, d: path, fill: 'none', stroke: theme.hairline }),
        React.createElement('path', {
          key: `${path}-progress`, d: path, fill: 'none', stroke: theme.gold, strokeWidth: 1.5,
          pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 1 - progress,
          style: reducedMotion ? undefined : { transition: 'stroke-dashoffset 220ms ease' },
        }),
      ])) : <Canvas style={StyleSheet.absoluteFill}>
      {paths.map(path => <React.Fragment key={path}>
        <Path path={path} style="stroke" strokeWidth={1} color={theme.hairline} />
        <Path path={path} style="stroke" strokeWidth={1.5} color={theme.gold} end={fill} />
      </React.Fragment>)}
    </Canvas>}
  </View>;
}

const thread = 'M10 10 Q148 38 286 10';
const beads = Array.from({ length: 11 }, (_, index) => {
  const t = index / 10;
  return { x: 10 + t * 276, y: 10 + 56 * t * (1 - t) };
});

export function BeadedThread({ count }: { count: number }) {
  const theme = useSanctuaryTheme();
  const { width } = useWindowDimensions();
  const threadWidth = Math.min(296, Math.max(1, width - 72));
  const scale = threadWidth / 296;
  const filled = count ? (count - 1) % beads.length + 1 : 0;
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {Platform.OS === 'web' ? React.createElement('svg', { width: threadWidth, height: 42, viewBox: '0 0 296 42', 'aria-hidden': true },
      React.createElement('path', { d: thread, fill: 'none', stroke: theme.hairline }),
      ...beads.map(({ x, y }, index) => React.createElement('circle', {
        key: x, cx: x, cy: y, r: index === filled - 1 ? 5 : 3.5, fill: index < filled ? theme.gold : theme.ribbonEdge,
      }))) : <Canvas style={{ width: threadWidth, height: 42 }}>
      <Group transform={[{ scale }]}>
        <Path path={thread} style="stroke" strokeWidth={1} color={theme.hairline} />
        {beads.map(({ x, y }, index) => <Circle key={x} cx={x} cy={y} r={index === filled - 1 ? 5 : 3.5}
          color={index < filled ? theme.gold : theme.ribbonEdge} />)}
      </Group>
    </Canvas>}
  </View>;
}
