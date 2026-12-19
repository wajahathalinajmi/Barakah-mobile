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
const quranIconSize = 20;
const quranGlowRadius = 24;
const quranGlowHeight = 12;

function cradlePath(width: number, x: number, kind: 'full' | 'rail' | 'accent' = 'full') {
  'worklet';
  const left = Math.max(0, x - 32);
  const right = Math.min(width, x + 32);
  const cp = 32 * 0.48;
  const start = `M 0 10 L ${left.toFixed(2)} 10`;
  const end = `L ${width.toFixed(2)} 10`;
  const dip = `C ${(left + cp).toFixed(2)} 10, ${(x - cp * 0.72).toFixed(2)} 17.00, ${x.toFixed(2)} 17.00 C ${(x + cp * 0.72).toFixed(2)} 17.00, ${(right - cp).toFixed(2)} 10, ${right.toFixed(2)} 10`;
  if (kind === 'accent') return `M ${left.toFixed(2)} 10 ${dip}`;
  if (kind === 'rail') return `${start} M ${right.toFixed(2)} 10 ${end}`;
  return `${start} ${dip} ${end}`;
}

function Tab({ tab, active, reduced, quiet, mutedIcon, iconGlow }: {
  tab: CradleTab; active: boolean; reduced: boolean; quiet: boolean; mutedIcon?: string; iconGlow?: string[];
}) {
  const theme = useSanctuaryTheme();
  const lift = useSharedValue(0);
  useEffect(() => {
    lift.value = withTiming(active ? -3.5 : 0, { duration: reduced ? 0 : 240, easing: editorialEase });
  }, [active, lift, reduced]);
  const motion = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));
  const color = active ? theme.action : theme.inkMuted;
  return <Pressable accessibilityRole="tab" accessibilityLabel={tab.label}
    accessibilityState={{ selected: active }} onPress={tab.press} onLongPress={tab.longPress}
    style={{ flex: 1, minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 4,
      paddingHorizontal: 2 }}>
    <Animated.View style={[motion, !active && { opacity: 0.48 }]}>
      {iconGlow && <View pointerEvents="none" importantForAccessibility="no-hide-descendants" style={styles.iconGlow}>
        {/* Ref: .nav-cradle-glow. Center the falloff on the Quran glyph and follow its existing lift. */}
        {Platform.OS === 'web'
          ? <View style={{ flex: 1, backgroundImage: `radial-gradient(ellipse closest-side, ${iconGlow[0]}, ${iconGlow[1]})` }} />
          : <Canvas style={StyleSheet.absoluteFill}>
            <Group transform={[{ scaleY: quranGlowHeight / quranGlowRadius }]}>
              <Circle cx={quranGlowRadius} cy={quranGlowRadius} r={quranGlowRadius}>
                <RadialGradient c={vec(quranGlowRadius, quranGlowRadius)} r={quranGlowRadius} colors={iconGlow} />
              </Circle>
            </Group>
          </Canvas>}
      </View>}
      <VectorIcon name={tab.icon} color={active ? color : mutedIcon ?? color} />
    </Animated.View>
    <View style={!quiet && styles.label}>
    <Text style={[
      typography.ui, { color, opacity: active ? 1 : 0.48, fontSize: quiet ? 10 : 13, lineHeight: quiet ? 13 : 18, letterSpacing: quiet ? 0.2 : 0,
        textAlign: 'center', fontWeight: active ? '500' : '400' },
    ]}>{tab.label}</Text>
    {active && !quiet && <View pointerEvents="none" style={[styles.dot, { backgroundColor: theme.goldPrimary }]} />}
    </View>
  </Pressable>;
}

export function HairlineCradle({ tabs, selected, insets, quietIndex = false, transparent = false }: {
  tabs: readonly CradleTab[]; selected: string; insets: Required<Insets>;
  /** Compatibility marker for callers that opted into the now-default layout. */
  refined?: boolean; quietIndex?: boolean; transparent?: boolean;
}) {
  const theme = useSanctuaryTheme();
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  const [hasLayout, setHasLayout] = useState(false);
  const left = Math.max(10, insets.left), right = Math.max(10, insets.right);
  const activeIndex = Math.max(0, tabs.findIndex(tab => tab.id === selected));
  const target = left + (width - left - right) * ((activeIndex + 0.5) / tabs.length);
  const bottomPadding = Math.max(4, insets.bottom);
  const barHeight = 64 + bottomPadding;
  const railColor = theme.hairline;
  const gold = theme.goldPrimary;
  const activeCradle = quietIndex && selected === 'quran';
  const dotY = 69;

  useEffect(() => {
    if (width <= 0) return;
    x.value = hasLayout && !reduced ? withSpring(target, cradleSpring) : target;
    if (!hasLayout) setHasLayout(true);
  }, [hasLayout, reduced, target, width, x]);
  const path = useDerivedValue(() => cradlePath(width, x.value, activeCradle ? 'rail' : 'full'));
  const accent = useDerivedValue(() => cradlePath(width, x.value, 'accent'));
  const glowPosition = useDerivedValue(() => [{ translateX: x.value - 33 }]);

  return <View onLayout={event => setWidth(event.nativeEvent.layout.width)}
    style={{ minHeight: quietIndex ? Math.max(82, barHeight) : barHeight, backgroundColor: transparent ? 'transparent' : theme.bgBase }}>
    {hasLayout && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Platform.OS === 'web' ? React.createElement('svg', {
        width, height: '100%', 'aria-hidden': true,
      },
      React.createElement('path', {
        d: cradlePath(width, target, activeCradle ? 'rail' : 'full'), fill: 'none', stroke: railColor, strokeWidth: sanctuaryStroke,
      }),
      activeCradle && React.createElement('path', {
        d: cradlePath(width, target, 'accent'), fill: 'none', stroke: gold, strokeWidth: 0.75,
      }),
      quietIndex && React.createElement('circle', { cx: target, cy: dotY, r: 1.75, fill: gold }))
      : <Canvas style={StyleSheet.absoluteFill}>
        {!quietIndex && <Group transform={glowPosition}>
          <Group transform={[{ translateY: 4 }, { scaleY: glowScaleY }]}>
            <Rect x={0} y={0} width={66} height={40 / glowScaleY}>
              <RadialGradient c={vec(33, 40 * 0.42 / glowScaleY)} r={glowRadius}
                colors={[theme.goldGlow, 'transparent']} positions={[0, 0.72]} />
            </Rect>
          </Group>
        </Group>}
        <Path path={path} color={railColor} strokeWidth={sanctuaryStroke} style="stroke" />
        {activeCradle && <Path path={accent} color={gold} strokeWidth={0.75} style="stroke" />}
        {quietIndex && <Circle cx={x} cy={dotY} r={1.75} color={gold} />}
      </Canvas>}
    </View>}
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', alignItems: 'stretch',
      paddingTop: 16, paddingBottom: bottomPadding, paddingLeft: left, paddingRight: right }}>
      {tabs.map(tab => <Tab key={tab.id} tab={tab} active={tab.id === selected} reduced={reduced} quiet={quietIndex}
        mutedIcon={theme.inkMuted} iconGlow={activeCradle && tab.id === selected ? [theme.goldGlow, 'transparent'] : undefined} />)}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  label: { alignItems: 'center', paddingBottom: 5 },
  dot: { position: 'absolute', bottom: -1, width: 3.5, height: 3.5, borderRadius: 2 },
  iconGlow: {
    position: 'absolute', top: quranIconSize / 2 - quranGlowHeight, left: quranIconSize / 2 - quranGlowRadius,
    width: quranGlowRadius * 2, height: quranGlowHeight * 2,
  },
});
