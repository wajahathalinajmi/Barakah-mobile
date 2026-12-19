jest.mock('expo-router/react-navigation', () => ({ ThemeProvider: 'ThemeProvider', useTheme: () => ({ colors: {} }) }));
import React from 'react';
import { mount, act } from './mounted';
import { BottomPanel } from '../app/(tabs)/_layout';

jest.mock('../src/features/sanctuary/SanctuarySurface', () => ({ SanctuarySurface: 'SanctuarySurface' }));

const mockDismiss = jest.fn();
const mockNavigate = jest.fn();
const mockHaptic = jest.fn();

jest.mock('react-native', () => ({ Keyboard: { dismiss: () => mockDismiss() } }));
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate }) }));
jest.mock('../src/features/sanctuary/HairlineCradle', () => ({ HairlineCradle: 'HairlineCradle' }));
jest.mock('../src/features/sanctuary/haptics', () => ({ sanctuaryHaptic: (...args: unknown[]) => mockHaptic(...args) }));

const names = ['index', 'quran', 'learn', 'listen', 'more', 'rewards', 'profile'];
function props(name: string, prevent = false, section?: string) {
  return {
    state: { index: names.indexOf(name), routes: names.map(id => ({
      key: id, name: id, params: id === 'learn' ? { section } : undefined,
    })) },
    emitter: { emit: jest.fn(() => ({ defaultPrevented: prevent })) },
    navigateToTab: jest.fn(), insets: { bottom: 12, left: 0, right: 0, top: 0 },
  } as unknown as React.ComponentProps<typeof BottomPanel>;
}

it('exposes the five reference tabs and hides the bar on the immersive route', async () => {
  const root = await mount(<BottomPanel {...props('learn', false, 'dhikr')} />);
  const bar = () => root.container.queryAll(n => n.type === 'HairlineCradle');
  expect(bar()[0].props.tabs.map((tab: { label: string }) => tab.label)).toEqual(['Home', 'Quran', 'Listen', 'Dhikr', 'More']);
  expect(bar()[0].props.selected).toBe('learn');
  expect(bar()[0].props.refined).toBe(true);
  await act(async () => root.render(<BottomPanel {...props('quran')} />));
  expect(bar()[0].props.quietIndex).toBe(true);
  await act(async () => root.render(<BottomPanel {...props('quran')} readerOpen />));
  expect(bar()[0].props.quietIndex).toBe(false);
  await act(async () => root.render(<BottomPanel {...props('quran')} readerOpen fullBleedReader />));
  expect(bar()).toHaveLength(0);
  await act(async () => root.render(<BottomPanel {...props('profile')} />));
  expect(bar()[0].props.selected).toBe('more');
  await act(async () => root.render(<BottomPanel {...props('listen')} />));
  expect(bar()).toHaveLength(0);
  await act(async () => root.unmount());
});

it('emits reselect, respects prevented navigation, and routes Dhikr into the existing library', async () => {
  const initial = props('index');
  const root = await mount(<BottomPanel {...initial} />);
  const tabs = () => root.container.queryAll(n => n.type === 'HairlineCradle')[0].props.tabs;
  await act(async () => tabs()[0].press());
  expect(initial.emitter.emit).toHaveBeenCalledWith({ type: 'tabPress', target: 'index', canPreventDefault: true });
  expect(initial.navigateToTab).not.toHaveBeenCalled();
  expect(mockDismiss).toHaveBeenCalled();
  await act(async () => tabs()[3].press());
  expect(mockHaptic).toHaveBeenCalledWith('selection');
  expect(mockNavigate).toHaveBeenCalledWith({ pathname: '/learn', params: { section: 'dhikr', entry: expect.any(String) } });
  await act(async () => tabs()[1].press());
  expect(initial.navigateToTab).toHaveBeenCalledWith('quran');
  const blocked = props('index', true);
  await act(async () => root.render(<BottomPanel {...blocked} />));
  await act(async () => tabs()[1].press());
  expect(blocked.navigateToTab).not.toHaveBeenCalled();
  await act(async () => root.unmount());
});
