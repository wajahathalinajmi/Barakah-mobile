import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View, type Insets } from 'react-native';
import { Canvas, Circle, Group, Path, RadialGradient, Rect, vec } from '@shopify/react-native-skia';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useReducedMotion } from '@/components/ScrollTools';
import { sanctuaryStroke, typography, useSanctuaryTheme } from './material';
import { cradleSpring, editorialEase } from './motion';
import { VectorIcon, type SanctuaryIcon } from './VectorIcon';

export type CradleTab = {
  id: string; icon: SanctuaryIcon; label: string; press: () => void; longPress?: () => void;
};

const glowRadius = 33 * Math.SQRT2;
const glowScaleY = (40 * 0.58) / 33;

function cradlePath(width: number, x: number) {
  'worklet';
  const left = Math.max(0, x - 32);
  const right = Math.min(width, x + 32);
  const cp = 32 * 0.48;
  return `M 0 10 L ${left.toFixed(2)} 10 C ${(left + cp).toFixed(2)} 10, ${(x - cp * 0.72).toFixed(2)} 17.00, ${x.toFixed(2)} 17.00 C ${(x + cp * 0.72).toFixed(2)} 17.00, ${(right - cp).toFixed(2)} 10, ${right.toFixed(2)} 10 L ${width.toFixed(2)} 10`;
}

function Tab({ tab, active, reduced }: { tab: CradleTab; active: boolean; reduced: boolean }) {
  const theme = useSanctuaryTheme();
  const lift = useSharedValue(0);
  useEffect(() => {
    lift.value = withTiming(active ? -3.5 : 0, { duration: reduced ? 0 : 340, easing: editorialEase });
  }, [active, lift, reduced]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));
  const color = active ? theme.gold : theme.ink;
  return <Pressable accessibilityRole="tab" accessibilityLabel={tab.label}
    accessibilityState={{ selected: active }} onPress={tab.press} onLongPress={tab.longPress}
    style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: active ? 1 : 0.42 }}>
    <Animated.View style={motion}><VectorIcon name={tab.icon} color={color} /></Animated.View>
    <Text numberOfLines={1} maxFontSizeMultiplier={1.3} style={[
      typography.ui, { color, fontSize: 10, letterSpacing: 0.2, fontWeight: active ? '500' : '400' },
    ]}>{tab.label}</Text>
  </Pressable>;
}

export function HairlineCradle({ tabs, selected, insets }: {
  tabs: readonly CradleTab[]; selected: string; insets: Required<Insets>;
}) {
  const theme = useSanctuaryTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const [hasLayout, setHasLayout] = useState(false);
  const left = Math.max(10, insets.left), right = Math.max(10, insets.right);
  const activeIndex = Math.max(0, tabs.findIndex(tab => tab.id === selected));
  const target = left + (width - left - right) * ((activeIndex + 0.5) / tabs.length);
  const barHeight = 82 + Math.max(0, insets.bottom - 18);

  useEffect(() => {
    if (width <= 0) return;
    x.value = hasLayout && !reduced ? withSpring(target, cradleSpring) : target;
    if (!hasLayout) setHasLayout(true);
  }, [hasLayout, reduced, target, width, x]);
  const path = useDerivedValue(() => cradlePath(width, x.value));
  const glowPosition = useDerivedValue(() => [{ translateX: x.value - 33 }]);

  return <View onLayout={event => setWidth(event.nativeEvent.layout.width)}
    style={{ height: barHeight, backgroundColor: theme.background }}>
    {hasLayout && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Platform.OS === 'web' ? React.createElement('svg', {
        width, height: barHeight, 'aria-hidden': true,
      },
      React.createElement('path', {
        d: cradlePath(width, target), fill: 'none', stroke: theme.hairline, strokeWidth: sanctuaryStroke,
      }),
      React.createElement('circle', { cx: target, cy: barHeight - 13.75, r: 1.75, fill: theme.gold }))
      : <Canvas style={StyleSheet.absoluteFill}>
        <Group transform={glowPosition}>
          <Group transform={[{ translateY: 4 }, { scaleY: glowScaleY }]}>
            <Rect x={0} y={0} width={66} height={40 / glowScaleY}>
              <RadialGradient c={vec(33, 40 * 0.42 / glowScaleY)} r={glowRadius}
                colors={[theme.goldGlow, 'transparent']} positions={[0, 0.72]} />
            </Rect>
          </Group>
        </Group>
        <Path path={path} color={theme.hairline} strokeWidth={sanctuaryStroke} style="stroke" />
        <Circle cx={x} cy={barHeight - 13.75} r={1.75} color={theme.gold} />
      </Canvas>}
    </View>}
    <View accessibilityRole="tablist" style={{ flex: 1, flexDirection: 'row', alignItems: 'center',
      paddingTop: 12, paddingBottom: Math.max(18, insets.bottom), paddingLeft: left, paddingRight: right }}>
      {tabs.map(tab => <Tab key={tab.id} tab={tab} active={tab.id === selected} reduced={reduced} />)}
    </View>
  </View>;
}
