import React, { useId, type PropsWithChildren } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { Canvas, Fill, LinearGradient, vec } from '@shopify/react-native-skia';
import { sanctuaryLighting } from '@/theme/sanctuaryTokens';
import { sanctuaryThemes, useSanctuaryTheme } from './material';

const archivalGrain = require('../../../assets/sanctuary/grain-82.png');

export function SanctuarySurface({ children, lighting = 'canvas' }: PropsWithChildren<{ lighting?: 'index' | 'canvas' }>) {
  const theme = useSanctuaryTheme();
  const { center, ry, offsets, colors } = sanctuaryLighting[theme === sanctuaryThemes.light ? 'light' : 'dark'][lighting];
  const id = useId().replace(/[^\w-]/g, '');
  const baseId = `paper-${id}`;

  return <View style={{ flex: 1, backgroundColor: theme.bgBase }}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={baseId} cx="50%" cy={center} rx="88%" ry={ry}>
            {colors.map((color, index) => <Stop key={color} offset={offsets[index]} stopColor={color} />)}
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${baseId})`} />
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
