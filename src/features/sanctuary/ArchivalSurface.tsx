import React, { useState, type PropsWithChildren } from 'react';
import { Image, Platform, StyleSheet, View } from 'react-native';
import { Canvas, Group, ImageShader, Paint, RadialGradient, Rect, useImage, vec } from '@shopify/react-native-skia';
import { useSanctuaryTheme } from './material';

// Rasterized from the references' stitched, desaturated, three-octave feTurbulence.
const grainTiles = {
  82: require('../../../assets/sanctuary/grain-82.png'),
  84: require('../../../assets/sanctuary/grain-84.png'),
  85: require('../../../assets/sanctuary/grain-85.png'),
};
type PaperTreatment = { background: string; ambient: readonly string[]; grainOpacity: number; stops?: readonly number[]; radius?: number; center?: number; blend?: 'multiply' | 'overlay' };
type SurfaceProps = PropsWithChildren<{
  elevated?: boolean; grain?: keyof typeof grainTiles; paper?: PaperTreatment; ambientCenterY?: number;
}>;

function Grain({ background, source, width, height, paper, ambientCenterY }: {
  background: string; source: number; width: number; height: number; paper?: PaperTreatment; ambientCenterY: number;
}) {
  const theme = useSanctuaryTheme();
  const tile = useImage(source);
  if (!tile) return null;
  return <Canvas style={StyleSheet.absoluteFill}>
    <Rect x={0} y={0} width={width} height={height} color={background} />
    {paper && <Rect x={0} y={0} width={width} height={height}>
      {/* Ref: .ambient-light. The list-centered wash fades into the base paper. */}
      <RadialGradient c={vec(width / 2, ambientCenterY)} r={paper.radius ? Math.max(width, height) * paper.radius : Math.hypot(width / 2, height / 2)}
        colors={[...paper.ambient]} positions={paper.stops ? [...paper.stops] : undefined} />
    </Rect>}
    <Group layer={<Paint blendMode={paper?.blend ?? (paper ? 'multiply' : theme.grainBlend)} opacity={paper?.grainOpacity ?? theme.grainOpacity} />}>
      <Rect x={0} y={0} width={width} height={height}>
        <ImageShader image={tile} fit="none" tx="repeat" ty="repeat" x={0} y={0} width={128} height={128} />
      </Rect>
    </Group>
  </Canvas>;
}

export function ArchivalSurface({ children, elevated, grain = 84, paper, ambientCenterY }: SurfaceProps) {
  const theme = useSanctuaryTheme();
  const background = paper?.background ?? (elevated ? theme.elevated : theme.background);
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const centerY = ambientCenterY ?? height * (paper?.center ?? 0.65);

  return <View
    style={{ flex: 1, backgroundColor: background }}
    onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
  >
    {width > 0 && height > 0 && <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Platform.OS === 'web'
        ? <View style={paper ? {
            flex: 1,
            backgroundImage: `radial-gradient(circle ${paper.radius ? Math.max(width, height) * paper.radius : Math.hypot(width / 2, height / 2)}px at 50% ${centerY}px, ${paper.ambient.map((color, index) => paper.stops ? `${color} ${paper.stops[index] * 100}%` : color).join(', ')})`,
          } : undefined}><Image source={grainTiles[grain]} resizeMode="repeat" style={{ width, height, opacity: paper?.grainOpacity ?? theme.grainOpacity, mixBlendMode: paper?.blend }} /></View>
        : <Grain background={background} source={grainTiles[grain]} width={width} height={height} paper={paper} ambientCenterY={centerY} />}
    </View>}
    {children}
  </View>;
}
