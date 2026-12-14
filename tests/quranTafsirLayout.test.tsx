import React from 'react';
import { mount, act } from './mounted';
import type { Root } from 'test-renderer';
import { QuranTafsir } from '../src/features/quran/QuranTafsir';
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('../src/features/quran/useQuranColors', () => ({ useQuranColors: () => ({ dark: true, background: '#101A14', text: '#E4EBE4', muted: '#A2AFA3', accent: '#B8C79D', line: '#2B372E', panel: '#1D211B' }) }));
jest.mock('../src/features/sanctuary/SanctuarySurface', () => ({ SanctuarySurface: 'SanctuarySurface' }));
jest.mock('../src/features/quran/QuranText', () => ({ QuranText: 'QuranText' }));
jest.mock('react-native-safe-area-context', () => ({ SafeAreaProvider: 'SafeAreaProvider', SafeAreaView: 'SafeAreaView' }));
jest.mock('../src/components/ScrollTools', () => ({ useReducedMotion:()=>false, usePageScroll: () => ({ onScroll: jest.fn(), top: jest.fn(), showTop: false }), BackToTop: () => null }));
const props = { verseKey: '2:89', surahName: 'Al-Baqara', ayah: { text: 'Synthetic layout fixture', translation: 'Translation fixture' }, text: 'Source paragraph one.\n\nSource paragraph two.', loading: false, onClose: jest.fn() };
let root: Root;
beforeEach(async () => { root = await mount(<QuranTafsir {...props} />); });
afterEach(async () => { await act(async () => root.unmount()); });
describe('mounted full-height Tafsir reading layout', () => {
  it('opens full screen with one expanding reading surface', () => {
    expect(root.container.queryAll(node => node.props.presentationStyle === 'fullScreen').length).toBeGreaterThan(0);
    const readers = root.container.queryAll(node => node.props.testID === 'tafsir-reader', { matchDeepestOnly: true });
    expect(readers).toHaveLength(1);
    expect(readers[0].props.style).toEqual({ flex: 1 });
    expect(readers[0].props.contentContainerStyle.flexGrow).toBe(1);
    expect(readers[0].props.style.height).toBeUndefined();
    expect(readers[0].props.style.maxHeight).toBeUndefined();
  });
  it('keeps title, translation and complete commentary on the same reading surface', () => {
    const reader = root.container.queryAll(node => node.props.testID === 'tafsir-reader', { matchDeepestOnly: true })[0];
    const content = JSON.stringify(reader.toJSON());
    for (const text of ['QUR’AN COMMENTARY', 'Translation fixture', 'Source paragraph one.', 'Source paragraph two.']) expect(content).toContain(text);
  });
});

it('keeps a source failure distinct from commentary and exposes retry',async()=>{const retry=jest.fn();await act(async()=>root.render(<QuranTafsir {...props} text="" error="Synthetic network failure" onRetry={retry}/>));const content=JSON.stringify(root.container.toJSON());expect(content).toContain('Synthetic network failure');expect(content).not.toContain('Source paragraph one.');const button=root.container.queryAll(n=>n.props.accessibilityLabel==='Retry Tafsir'&&!!n.props.onPress,{matchDeepestOnly:true})[0];await act(async()=>button.props.onPress());expect(retry).toHaveBeenCalledTimes(1);});

