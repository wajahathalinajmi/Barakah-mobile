import React, { useState, type PropsWithChildren } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Canvas, Group, ImageShader, Paint, Rect, useImage } from '@shopify/react-native-skia';
import { useSanctuaryTheme } from './material';

// Rasterized from the references' stitched, desaturated, three-octave feTurbulence.
const grainTiles = {
  82: require('../../../assets/sanctuary/grain-82.png'),
  84: require('../../../assets/sanctuary/grain-84.png'),
  85: require('../../../assets/sanctuary/grain-85.png'),
};
type SurfaceProps = PropsWithChildren<{ elevated?: boolean; grain?: keyof typeof grainTiles }>;

function Grain({ background, source, width, height }: {
  background: string; source: number; width: number; height: number;
}) {
  const theme = useSanctuaryTheme();
  const tile = useImage(source);
  if (!tile) return null;
  return <Canvas style={StyleSheet.absoluteFill}>
    <Rect x={0} y={0} width={width} height={height} color={background} />
    <Group layer={<Paint blendMode={theme.grainBlend} opacity={theme.grainOpacity} />}>
      <Rect x={0} y={0} width={width} height={height}>
        <ImageShader image={tile} fit="none" tx="repeat" ty="repeat" x={0} y={0} width={128} height={128} />
      </Rect>
    </Group>
  </Canvas>;
}

export function ArchivalSurface({ children, elevated, grain = 84 }: SurfaceProps) {
  const theme = useSanctuaryTheme();
  const background = elevated ? theme.elevated : theme.background;
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });

  return <View
    style={{ flex: 1, backgroundColor: background }}
    onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
  >
    {width > 0 && height > 0 && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Platform.OS === 'web'
        ? <Image source={grainTiles[grain]} resizeMode="repeat" style={{ width, height, opacity: theme.grainOpacity }} />
        : <Grain background={background} source={grainTiles[grain]} width={width} height={height} />}
    </View>}
    {children}
  </View>;
}
