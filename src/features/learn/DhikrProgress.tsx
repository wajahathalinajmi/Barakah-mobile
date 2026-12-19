import React from 'react';
import { Platform, View, useWindowDimensions } from 'react-native';
import { Canvas, Circle, Group, Path } from '@shopify/react-native-skia';
import { useSanctuaryTheme } from '@/features/sanctuary/material';

const thread = 'M10 10 Q148 38 286 10';
const beads = Array.from({ length: 33 }, (_, index) => {
  const t = index / 32;
  return { x: 10 + t * 276, y: 10 + 56 * t * (1 - t) };
});

export function BeadedThread({ count }: { count: number }) {
  const theme = useSanctuaryTheme();
  const { width } = useWindowDimensions();
  const threadWidth = Math.min(296, Math.max(1, width - 72));
  const scale = threadWidth / 296;
  const filled = count ? (count - 1) % beads.length + 1 : 0;
  const active = beads[filled - 1];
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
    {Platform.OS === 'web' ? React.createElement('svg', { width: threadWidth, height: 42, viewBox: '0 0 296 42', 'aria-hidden': true },
      React.createElement('path', { d: thread, fill: 'none', stroke: theme.hairline }),
      active && React.createElement('circle', { cx: active.x, cy: active.y, r: 5, fill: theme.goldGlow }),
      ...beads.map(({ x, y }, index) => React.createElement('circle', {
        key: x, cx: x, cy: y, r: index === filled - 1 ? 2.6 : 1.45, fill: index < filled ? theme.goldPrimary : theme.inkMuted, opacity: index < filled ? 1 : .38,
      }))) : <Canvas style={{ width: threadWidth, height: 42 }}>
      <Group transform={[{ scale }]}>
        <Path path={thread} style="stroke" strokeWidth={1} color={theme.hairline} />
        {active && <Circle cx={active.x} cy={active.y} r={5} color={theme.goldGlow} />}
        {beads.map(({ x, y }, index) => <Circle key={x} cx={x} cy={y} r={index === filled - 1 ? 2.6 : 1.45}
          color={index < filled ? theme.goldPrimary : theme.inkMuted} opacity={index < filled ? 1 : .38} />)}
      </Group>
    </Canvas>}
  </View>;
}
