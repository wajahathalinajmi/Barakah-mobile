import { sanctuaryTokens } from '../src/theme/sanctuaryTokens';
import React from 'react';
import { act, mount } from './mounted';
import { defaultTrackerState, normalizeTrackerState } from '../src/types/tracker';
import { sharedBookmarkQuran } from '../src/services/trackerPreservation';
import { QuietSurahIndex } from '../src/features/quran/QuietSurahIndex';

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: 'SafeAreaView',
  useSafeAreaInsets: () => ({ top: 24, bottom: 24, left: 0, right: 0 }),
}));
jest.mock('../src/state/AppProvider', () => ({ useApp: () => ({ state: { appearance: 'light' } }) }));
jest.mock('../src/features/sanctuary/SanctuarySurface', () => ({ SanctuarySurface: 'SanctuarySurface' }));
jest.mock('../src/features/sanctuary/SilkBookmarkRibbon', () => ({ SilkBookmarkTick: 'SilkBookmarkTick' }));
jest.mock('../src/features/sanctuary/VectorIcon', () => ({ VectorIcon: 'VectorIcon' }));
jest.mock('react-native', () => {
  const React = require('react') as typeof import('react');
  return {
  View: 'View', Text: 'Text', Pressable: 'Pressable', TextInput: 'TextInput', ActivityIndicator: 'ActivityIndicator',
  Keyboard: { dismiss: jest.fn() }, StyleSheet: { hairlineWidth: 0.5 },
  FlatList: ({ data, renderItem }: { data: { key: string }[]; renderItem: (params: { item: { key: string } }) => React.ReactNode }) =>
    React.createElement('List', null, data.map(item => React.createElement(React.Fragment, { key: item.key }, renderItem({ item })))),
  };
});

const chapter = { number: 67, name: 'المُلْك', englishName: 'Al-Mulk', englishNameTranslation: 'The Sovereignty',
  numberOfAyahs: 30, revelationType: 'Meccan' };
const bookmark = { surahId: 67, surahName: 'Al-Mulk', ayah: 14, page: 562 };

it('finds Arabic titles and opens the selected saved ayah, Continue and Juz through their callbacks', async () => {
  const onSurah = jest.fn(), onJuz = jest.fn(), onBookmark = jest.fn(), onContinue = jest.fn();
  const root = await mount(<QuietSurahIndex chapters={[chapter]} bookmarks={[bookmark]} progress={bookmark}
    onSurah={onSurah} onJuz={onJuz} onBookmark={onBookmark} onContinue={onContinue} />);
  const nodes = (label: string) => root.container.queryAll(node => node.props.accessibilityLabel === label);
  try {
    const [search] = nodes('Search Surahs');
    await act(async () => search.props.onChangeText('غائب'));
    expect(nodes('Al-Mulk, bookmarked')).toHaveLength(0);
    await act(async () => search.props.onChangeText('الملك'));
    await act(async () => nodes('Al-Mulk, bookmarked')[0].props.onPress());
    expect(onSurah).toHaveBeenCalledWith(chapter);
    expect(root.container.queryAll(node => node.type === 'SilkBookmarkTick')[0].props.color).toBe(sanctuaryTokens.light.goldPrimary);

    await act(async () => nodes('Continue Al-Mulk, ayah 14')[0].props.onPress());
    expect(onContinue).toHaveBeenCalledTimes(1);
    const tab = (title: string) => root.container.queryAll(node => node.type === 'Pressable'
      && node.props.accessibilityRole === 'tab').find(node => node.props.children.props.children === title);
    await act(async () => tab('Saved')!.props.onPress());
    await act(async () => nodes('Al-Mulk, ayah 14, bookmarked')[0].props.onPress());
    expect(onBookmark).toHaveBeenCalledWith(bookmark);
    await act(async () => tab('Juz')!.props.onPress());
    await act(async () => nodes('Juz 30')[0].props.onPress());
    expect(onJuz).toHaveBeenCalledWith(30);
  } finally { await act(async () => root.unmount()); }
});

it('round-trips optional bookmark page metadata through the existing sync format', () => {
  const state = defaultTrackerState();
  state.quran.bookmarks = [bookmark];
  expect(normalizeTrackerState({ ...state, quran: sharedBookmarkQuran(state.quran) }).quran.bookmarks).toEqual([bookmark]);
});
