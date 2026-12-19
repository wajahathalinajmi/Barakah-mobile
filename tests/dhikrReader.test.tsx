jest.mock('react-native-svg', () => ({ __esModule: true, default: 'Svg', Circle: 'Circle' }));
import React from 'react';
import { act, mount } from './mounted';
import { DhikrScreen } from '../src/features/learn/DhikrScreen';
import { dailyPassages, hisnPassages } from '../src/features/learn/dhikrReaderData';
import { duaLibrary } from '../src/features/learn/library';
import { defaultTrackerState } from '../src/types/tracker';

let mockState = defaultTrackerState();
jest.mock('react-native-reanimated', () => ({ __esModule: true, default: { Text: 'Text' } }));
jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('react-native', () => ({
  PanResponder: { create: () => ({ panHandlers: {} }) },
  View: 'View', Text: 'Text', Pressable: 'Pressable', ScrollView: 'ScrollView', Modal: 'Modal',
  StyleSheet: { absoluteFill: {}, hairlineWidth: 1, create: (styles: unknown) => styles },
}));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaView: 'SafeAreaView' }));
jest.mock('../src/components/ui', () => ({ SyncNotice: () => null }));
jest.mock('../src/components/ScrollTools', () => ({ useReducedMotion: () => true }));
jest.mock('../src/state/AppProvider', () => ({
  useApp: () => ({
    state: mockState,
    updateState: (change: (draft: typeof mockState) => void) => change(mockState),
  }),
}));
jest.mock('../src/features/sanctuary/InlineSearch', () => ({ InlineSearch: 'InlineSearch' }));
jest.mock('../src/features/sanctuary/SanctuarySurface', () => ({ SanctuarySurface: 'SanctuarySurface' }));
jest.mock('../src/features/sanctuary/SilkBookmarkRibbon', () => ({ SilkBookmarkRibbon: 'Ribbon', SilkBookmarkTick: 'Tick' }));
jest.mock('../src/features/sanctuary/VectorIcon', () => ({ VectorIcon: 'VectorIcon' }));
jest.mock('../src/features/sanctuary/haptics', () => ({ sanctuaryHaptic: jest.fn() }));
jest.mock('../src/features/learn/DhikrMihrab', () => ({ DhikrMihrab: 'DhikrMihrab' }));
jest.mock('../src/features/learn/DhikrProgress', () => ({ BeadedThread: 'BeadedThread' }));
jest.mock('../src/features/learn/DhikrDayHistory', () => ({ DhikrDayHistory: 'DhikrDayHistory' }));
jest.mock('../src/features/learn/LearnAudio', () => ({
  LearnAudioProvider: ({ children }: { children: React.ReactNode }) => children,
  LearnAudio: 'LearnAudio',
  useLearnAudio: () => ({ stop: jest.fn() }),
}));

beforeEach(() => { mockState = defaultTrackerState(); });

test('the guided reader uses existing daily count keys and shares bookmarks with Saved', async () => {
  const root = await mount(<DhikrScreen initialMode="evening" />);
  const nodes = (type: string) => root.container.queryAll(node => node.type === type);
  try {
    const passage = dailyPassages.evening[0];
    const count = nodes('Pressable').find(node => node.props.accessibilityLabel?.startsWith('Count recitation:'));
    expect(count).toBeDefined();
    await act(async () => count!.props.onPress({ stopPropagation: jest.fn() }));
    expect(Object.values(mockState.adhkarCounts)[0][passage.countKey!]).toBe(1);
    const context = nodes('Pressable').find(node => node.props.accessibilityLabel === 'Virtue & Context');
    await act(async () => context!.props.onPress({ stopPropagation: jest.fn() }));
    const editorial = JSON.stringify(root.container.toJSON());
    expect(nodes('Text').some(node => node.props.children === passage.source[0])).toBe(true);
    expect(editorial).not.toContain('MIT license');
    await act(async () => nodes('Modal')[0].props.onRequestClose());
    await act(async () => nodes('Ribbon')[0].props.onToggle());
    expect(mockState.savedDuaIds).toEqual([passage.id]);
    await act(async () => nodes('Modal')[0].props.onRequestClose());
    const tabs = nodes('Pressable').filter(node => node.props.accessibilityRole === 'tab');
    await act(async () => tabs[3].props.onPress());
    expect(nodes('Tick')).toHaveLength(1);
  } finally { await act(async () => root.unmount()); }
});

test('Free Tasbih uses the beaded counter and writes to the dated dhikr history', async () => {
  const root = await mount(<DhikrScreen />);
  try {
    const nodes = (type: string) => root.container.queryAll(node => node.type === type);
    const free = nodes('Pressable').find(node => node.props.accessibilityLabel === 'Free Tasbih, Unguided counting');
    await act(async () => free!.props.onPress());
    expect(nodes('BeadedThread')).toHaveLength(1);
    expect(nodes('DhikrMihrab')).toHaveLength(0);
    const count = nodes('Pressable').find(node => node.props.accessibilityLabel === 'Count recitation: 0');
    await act(async () => count!.props.onPress({ stopPropagation: jest.fn() }));
    expect(mockState.tasbeehHistory).toEqual([expect.objectContaining({ name: 'Free Tasbih', count: 1 })]);
  } finally { await act(async () => root.unmount()); }
});

test('Hisn bookmarks retain existing persisted entry segment IDs', () => {
  const entry = duaLibrary.entries.find(item => item.id === 'entry-000066')!;
  expect(hisnPassages(entry).map(passage => passage.id)).toContain('entry-000066-0');
});
