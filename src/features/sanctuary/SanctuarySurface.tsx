import React, { useState, type PropsWithChildren } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Canvas, Fill, Group, ImageShader, LinearGradient, Paint, RadialGradient, Rect, useImage, vec } from '@shopify/react-native-skia';
import { blendSanctuaryColor, sanctuarySpotlight } from '@/theme/sanctuaryTokens';
import { useSanctuaryTheme } from './material';

// Rasterized from the reference's stitched, desaturated, three-octave feTurbulence.
const archivalGrain = require('../../../assets/sanctuary/grain-82.png');

type Lighting = { width: number; height: number; radius: number; centerY: number; colors: string[] };

function NativePaper({ width, height, radius, centerY, colors }: Lighting) {
  const theme = useSanctuaryTheme();
  const tile = useImage(archivalGrain);
  return <Canvas style={StyleSheet.absoluteFill}>
    <Rect x={0} y={0} width={width} height={height}>
      <RadialGradient c={vec(width / 2, centerY)} r={radius} colors={colors} positions={[...sanctuarySpotlight.stops]} />
    </Rect>
    {tile && <Group layer={<Paint blendMode={theme.grainBlend} opacity={theme.grainOpacity} />}>
      <Rect x={0} y={0} width={width} height={height}>
        <ImageShader image={tile} fit="none" tx="repeat" ty="repeat" x={0} y={0} width={128} height={128} />
      </Rect>
    </Group>}
  </Canvas>;
}

export function SanctuarySurface({ children }: PropsWithChildren) {
  const theme = useSanctuaryTheme();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const radius = Math.max(width, height) * sanctuarySpotlight.radius;
  const centerY = height * sanctuarySpotlight.centerY;
  const colors = [
    theme.bgGlowCenter,
    blendSanctuaryColor(theme.bgGlowCenter, theme.bgBase, sanctuarySpotlight.midBlend),
    theme.bgBase,
  ];
  const cssStops = colors.map((color, index) => `${color} ${sanctuarySpotlight.stops[index] * 100}%`).join(', ');

  return <View style={{ flex: 1, backgroundColor: theme.bgBase }}
    onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
    {width > 0 && height > 0 && <View pointerEvents="none" style={StyleSheet.absoluteFill}
      accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Platform.OS === 'web'
        ? <View style={{ flex: 1, backgroundImage: `radial-gradient(circle ${radius}px at 50% ${centerY}px, ${cssStops})` }}>
          <Image source={archivalGrain} resizeMode="repeat"
            style={{ width, height, opacity: theme.grainOpacity, mixBlendMode: theme.grainBlend }} />
        </View>
        : <NativePaper width={width} height={height} radius={radius} centerY={centerY} colors={colors} />}
    </View>}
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
