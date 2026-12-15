import React from 'react';
import { Platform } from 'react-native';
import { Canvas, Circle, DashPathEffect, Group, Path, RoundedRect } from '@shopify/react-native-skia';

const paths = {
  back: ['M15 6l-6 6 6 6'],
  home: ['M12 2.5C8.5 6.3 5 10 5 15c0 3.5 1.8 5.8 3.8 7 .7-3.4 3-5.8 6.4-5.8 1.6 0 2.9.6 3.8 1.5V15c0-5-3.5-8.7-7-12.5z'],
  quran: ['M12 6.5C10 5 7 4.5 4 5.2v13c3-.7 6-.2 8 1.3m0-13c2-1.5 5-2 8-1.3v13c-3-.7-6-.2-8 1.3m0-13v13'],
  layers: ['M3 9l9-5 9 5-9 5z', 'M3 13l9 5 9-5', 'M3 17l9 5 9-5'],
  jump: ['M12 6.8C9 4.8 5.8 4.5 3.2 5.5v12.7c2.8-1 5.9-.5 8.8 1.4 2.9-1.9 6-2.4 8.8-1.4V5.5c-2.6-1-5.8-.7-8.8 1.3z', 'M12 6.8v12.8', 'M6.3 10h2.8m5.8 0h2.8m-2.8 3.3h2.8'],
  listen: ['M4 13v-1a8 8 0 0 1 16 0v1'],
  dhikr: [],
  more: [],
  search: ['M20 20l-3.5-3.5'],
  view: ['M4 6h16', 'M4 12h10', 'M4 18h14'],
  share: ['M12 3v12', 'M7 8l5-5 5 5', 'M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5'],
} as const;
export type SanctuaryIcon = keyof typeof paths;

export function VectorIcon({ name, color, size = 20, stroke = 1.5 }: { name: SanctuaryIcon; color: string; size?: number; stroke?: number }) {
  if (Platform.OS === 'web') {
    const svg = React.createElement;
    return svg('svg', {
      width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: color,
      strokeWidth: stroke, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
    },
    ...paths[name].map(d => svg('path', { key: d, d })),
    name === 'search' && svg('circle', { cx: 11, cy: 11, r: 7 }),
    name === 'listen' && [3, 17.5].map(x => svg('rect', { key: x, x, y: 13, width: 3.5, height: 6, rx: 1.5 })),
    name === 'dhikr' && svg('circle', { cx: 12, cy: 12, r: 7.5, strokeDasharray: '2.5 3.5' }),
    name === 'dhikr' && svg('circle', { cx: 12, cy: 4.5, r: 1.4, fill: color, stroke: 'none' }),
    name === 'more' && [6, 12, 18].map(cx => svg('circle', { key: cx, cx, cy: 12, r: 1.2, fill: color, stroke: 'none' })));
  }
  return <Canvas style={{ width: size, height: size }}>
    <Group transform={[{ scale: size / 24 }]}>
      <Group color={color} style="stroke" strokeWidth={stroke} strokeCap="round" strokeJoin="round">
        {paths[name].map(path => <Path key={path} path={path} />)}
        {name === 'search' && <Circle cx={11} cy={11} r={7} />}
        {name === 'listen' && <>
          <RoundedRect x={3} y={13} width={3.5} height={6} r={1.5} />
          <RoundedRect x={17.5} y={13} width={3.5} height={6} r={1.5} />
        </>}
        {name === 'dhikr' && <Circle cx={12} cy={12} r={7.5}>
          <DashPathEffect intervals={[2.5, 3.5]} />
        </Circle>}
      </Group>
      {name === 'dhikr' && <Circle cx={12} cy={4.5} r={1.4} color={color} />}
      {name === 'more' && [6, 12, 18].map(x => <Circle key={x} cx={x} cy={12} r={1.2} color={color} />)}
    </Group>
  </Canvas>;
}
