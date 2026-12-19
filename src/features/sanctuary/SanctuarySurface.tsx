import React, { useId, type PropsWithChildren } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Canvas, Fill, LinearGradient, vec } from '@shopify/react-native-skia';
import { sanctuaryLighting } from '@/theme/sanctuaryTokens';
import { sanctuaryThemes, useSanctuaryTheme } from './material';

const archivalGrain = require('../../../assets/sanctuary/grain-82.png');
const baseOffsets = ['0%', '35%', '70%', '100%'];
const haloOffsets = ['0%', '25%', '50%', '75%', '100%'];

export function SanctuarySurface({ children, haloCenterY = '40%' }: PropsWithChildren<{ haloCenterY?: string }>) {
  const theme = useSanctuaryTheme();
  const { base, halo } = sanctuaryLighting[theme === sanctuaryThemes.light ? 'light' : 'dark'];
  const id = useId().replace(/[^\w-]/g, '');
  const baseId = `paper-${id}`;
  const haloId = `halo-${id}`;

  return <View style={{ flex: 1, backgroundColor: theme.bgBase }}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={baseId} cx="50%" cy="42%" rx="88%" ry="68%">
            {base.map((color, index) => <Stop key={color} offset={baseOffsets[index]} stopColor={color} />)}
          </RadialGradient>
          <RadialGradient id={haloId} cx="50%" cy={haloCenterY} rx={halo.rx} ry={halo.ry}>
            {halo.opacity.map((opacity, index) => <Stop key={index} offset={haloOffsets[index]}
              stopColor={halo.color} stopOpacity={opacity} />)}
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${baseId})`} />
        <Rect width="100%" height="100%" fill={`url(#${haloId})`} />
      </Svg>
      <Image source={archivalGrain} resizeMode="repeat" style={[
        StyleSheet.absoluteFill, { width: '100%', height: '100%', opacity: theme.grainOpacity },
        Platform.OS === 'web' && { mixBlendMode: theme.grainBlend },
      ]} />
    </View>
    {children}
  </View>;
}

/** Fades the viewport edge into the paper beneath overlay controls. */
export function SanctuarySurfaceFade({ height }: { height: number }) {
  const { bgBase } = useSanctuaryTheme();
  if (Platform.OS === 'web') return <View pointerEvents="none"
    style={[StyleSheet.absoluteFill, { backgroundImage: `linear-gradient(${bgBase}00, ${bgBase} ${height}px)` }]} />;
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Canvas style={StyleSheet.absoluteFill}>
      <Fill>
        <LinearGradient start={vec(0, 0)} end={vec(0, height)} colors={[`${bgBase}00`, bgBase]} />
      </Fill>
    </Canvas>
  </View>;
}
