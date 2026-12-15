import React from 'react';
import { act, mount } from './mounted';
import { IlluminatedStudyReader } from '../src/features/quran/IlluminatedStudyReader';

jest.mock('react-native', () => ({
  useWindowDimensions: () => ({ width: 372, height: 826, scale: 3, fontScale: 1 }),
  Platform: { OS: 'web' }, View: 'View', Text: 'Text', Pressable: 'Pressable', ScrollView: 'ScrollView', ActivityIndicator: 'ActivityIndicator',
  Modal: ({ children, visible }: { children: React.ReactNode; visible: boolean }) => {
    const React = require('react') as typeof import('react');
    return visible ? React.createElement(React.Fragment, null, children) : null;
  },
  Linking: { openURL: jest.fn() }, PanResponder: { create: jest.fn(() => ({ panHandlers: {} })) },
  StyleSheet: { hairlineWidth: .5, absoluteFill: {}, create: (styles: unknown) => styles },
}));
jest.mock('expo-status-bar', () => ({ StatusBar: 'StatusBar' }));
jest.mock('expo', () => ({ requireOptionalNativeModule: () => null }));
jest.mock('react-native-reanimated', () => ({
  __esModule: true, default: { View: 'AnimatedView' },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedStyle: (style: () => unknown) => style(),
  withTiming: (value: number) => value,
}));
jest.mock('../src/features/sanctuary/VectorIcon', () => ({ VectorIcon: 'VectorIcon' }));
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: 'SafeAreaProvider', SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 24, bottom: 24, left: 0, right: 0 }),
}));
jest.mock('../src/state/AppProvider', () => ({ useApp: () => ({ state: { appearance: 'light' } }) }));
jest.mock('../src/components/ScrollTools', () => ({ useReducedMotion: () => true }));
jest.mock('../src/features/sanctuary/SanctuarySurface', () => ({ SanctuarySurface: 'SanctuarySurface', SanctuarySurfaceFade: 'SanctuarySurfaceFade' }));
jest.mock('../src/features/sanctuary/SilkBookmarkRibbon', () => ({ SilkBookmarkRibbon: 'SilkBookmarkRibbon' }));
jest.mock('../src/features/quran/QuranText', () => ({ QuranText: 'QuranText' }));

const ayah = { numberInSurah: 14, text: 'Synthetic Arabic source fixture', translation: 'Fixture English meaning.' };

function fixture(overrides: Partial<React.ComponentProps<typeof IlluminatedStudyReader>> = {}) {
  return {
    surahId: 67, surahName: 'Al-Mulk', ayahCount: 30, ayah,
    layer: 'translation' as const, loading: false, error: '', warning: '', textScale: 1.1,
    tajweed: true, saved: true, word: { word: 'fixture', index: 2 },
    tafsir: { text: 'First source paragraph.\n\nSecond source paragraph.', loading: false, error: '', onRetry: jest.fn() },
    onWord: jest.fn(), onLayer: jest.fn(), onBack: jest.fn(), onBookmark: jest.fn(), onRetry: jest.fn(), onNext: jest.fn(),
    modeOptions: () => null, jumpOptions: () => null, settings: null,
    ...overrides,
  };
}

it('passes the original ayah, Tajweed and word focus to the native renderer', async () => {
  const props = fixture({ layer: 'word' });
  const root = await mount(<IlluminatedStudyReader {...props} />);
  try {
    const [arabic] = root.container.queryAll(node => node.type === 'QuranText');
    expect(arabic.props).toMatchObject({ ayahs: [ayah], colored: true, focusedWord: 2, scale: 1.1 });
    arabic.props.onWord(3, 'selected');
    expect(props.onWord).toHaveBeenCalledWith(3, 'selected');
    const [ribbon] = root.container.queryAll(node => node.type === 'SilkBookmarkRibbon');
    expect(ribbon.props.saved).toBe(true);
    ribbon.props.onToggle();
    expect(props.onBookmark).toHaveBeenCalledTimes(1);
    expect(root.container.queryAll(node => node.type === 'Pressable' && node.props.accessibilityLabel === 'Previous ayah')).toHaveLength(0);
  } finally { await act(async () => root.unmount()); }
});

it('opens full sourced commentary and returns to the same ayah', async () => {
  const props = fixture({ layer: 'tafsir' });
  const root = await mount(<IlluminatedStudyReader {...props} />);
  const tap = async (label: string) => {
    const [button] = root.container.queryAll(node => node.type === 'Pressable' && node.props.accessibilityLabel === label);
    expect(button).toBeDefined();
    await act(async () => button.props.onPress());
  };
  try {
    await tap('Open full tafsir');
    const open = JSON.stringify(root.container.toJSON());
    expect(open).toContain('First source paragraph.');
    expect(open).toContain('Second source paragraph.');
    expect(open).toContain('Source on Quran.com');
    expect(root.container.queryAll(node => node.type === 'QuranText').map(node => node.props.ayahs)).toEqual([[ayah], [ayah]]);
    await tap('Back to ayah');
    expect(root.container.queryAll(node => node.type === 'QuranText')).toHaveLength(1);
    expect(props.onNext).not.toHaveBeenCalled();
    const [canvas] = root.container.queryAll(node => node.type === 'Pressable' && node.props.accessibilityLabel === 'Hide reader controls');
    await act(async () => canvas.props.onAccessibilityAction({ nativeEvent: { actionName: 'increment' } }));
    expect(props.onNext).toHaveBeenCalledTimes(1);
  } finally { await act(async () => root.unmount()); }
});

it('preserves immersive state on a page turn and routes medallion taps to the exact passage index', async () => {
  const toggle = jest.fn();
  const page = { number: 562, ayahs: [ayah, { numberInSurah: 15, text: 'Second passage' }], activeIndex: 0 };
  const props = fixture({ page, audio: { playing: false, progress: 0, reciter: 'Reciter', onToggle: toggle } });
  const root = await mount(<IlluminatedStudyReader {...props} />);
  try {
    const [arabic] = root.container.queryAll(node => node.type === 'QuranText');
    act(() => arabic.props.medallions.onPress(1));
    expect(toggle).toHaveBeenCalledWith(1);
    const [canvas] = root.container.queryAll(node => node.type === 'Pressable' && node.props.accessibilityLabel === 'Hide reader controls');
    await act(async () => canvas.props.onPress());
    await act(async () => root.render(<IlluminatedStudyReader {...props} page={{ ...page, number: 563 }} />));
    expect(root.container.queryAll(node => node.type === 'Pressable' && node.props.accessibilityLabel === 'Show reader controls')).toHaveLength(1);
    expect(root.container.queryAll(node => node.type === 'AnimatedView' && node.props.importantForAccessibility === 'no-hide-descendants')).toHaveLength(2);
  } finally { await act(async () => root.unmount()); }
});

it('opens the book layout with verified labels and turns the ayah from its footer', async () => {
  const props = fixture({
    comparisons: [{ edition: 'en.pickthall', translator: 'Marmaduke Pickthall', text: 'Comparison fixture.' }],
  });
  const root = await mount(<IlluminatedStudyReader {...props} />);
  const nodes = (label: string) => root.container.queryAll(node =>
    node.type === 'Pressable' && node.props.accessibilityLabel === label);
  try {
    await act(async () => nodes('Open full translation')[0].props.onPress());
    const open = JSON.stringify(root.container.toJSON());
    expect(open).toContain('Marmaduke Pickthall');
    expect(open).toContain('Comparison fixture.');
    expect(open).toContain('67 · Al-Mulk · Ayah 14');
    expect(open).toContain('✦');
    expect(open).not.toContain('Tafsir & context');
    expect(nodes('Decrease editorial text size')).toHaveLength(1);
    expect(nodes('Previous Ayah')[0].props.disabled).toBe(true);
    await act(async () => nodes('Next Ayah')[0].props.onPress());
    expect(props.onNext).toHaveBeenCalledTimes(1);
  } finally { await act(async () => root.unmount()); }
});
