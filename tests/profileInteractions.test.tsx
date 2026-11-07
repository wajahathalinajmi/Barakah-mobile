import React from 'react';
import { mount, act } from './mounted';
import type { Root } from 'test-renderer';
import { Alert } from 'react-native';
import ProfileScreen from '../src/features/profile/ProfileScreen';
import { defaultTrackerState } from '../src/types/tracker';
import { WebButton, WebField } from '../src/components/WebsiteUI';
import { ProfileSelect } from '../src/features/profile/ProfileControls';
const mockState = defaultTrackerState();
const mockListen = jest.fn(() => jest.fn()); const mockSave = jest.fn(async () => {}); const mockSignOut = jest.fn(async () => {});
const mockUpdate = jest.fn((change: (draft: typeof mockState) => void) => change(mockState));
jest.mock('expo-router', () => ({ useRouter: () => ({ push: jest.fn(), navigate: jest.fn() }), useNavigation: () => ({ addListener: mockListen }), useFocusEffect: jest.fn() }));
jest.mock('../src/state/AppProvider', () => ({ useApp: () => ({ state: mockState, session: { user: { email: 'fixture@example.test', user_metadata: { full_name: 'Fixture Person' }, created_at: '2026-01-01T00:00:00Z' } }, updateState: mockUpdate, saveDisplayName: mockSave, signOut: mockSignOut }) }));
jest.mock('../src/components/WebsiteUI', () => ({ WebButton: 'WebButton', WebField: 'WebField', WebPanel: 'WebPanel', WebScreen: 'WebScreen', WebText: 'WebText', WebTitle: 'WebTitle', useWebsiteColors: () => ({ dark: true, muted: '#A5B1A6' }) }));
jest.mock('../src/features/profile/ProfileControls', () => ({ ProfileHeading: 'ProfileHeading', ProfileLabel: 'ProfileLabel', ProfileNote: 'ProfileNote', ProfileSelect: 'ProfileSelect' }));
let root: Root;
const nodes = () => root.container.queryAll(() => true);
jest.mock('../src/features/profile/AnalyticsScreen', () => ({ __esModule: true, default: 'AnalyticsFixture' }));
describe('Profile interaction regression checks', () => {
  beforeEach(async () => { jest.clearAllMocks(); mockState.profile = {}; mockState.appearance = 'light'; root = await mount(<ProfileScreen />); });
  afterEach(async () => { await act(async () => root.unmount()); jest.restoreAllMocks(); });
  it('preserves Analytics across rerenders and does not register a destructive tab reset', async () => {
    await act(async () => { nodes().find(node => node.props.label === 'View spiritual analytics ↗')!.props.onPress(); });
    expect(JSON.stringify(root.container.toJSON())).toContain('AnalyticsFixture');
    await act(async () => root.render(<ProfileScreen />));
    expect(JSON.stringify(root.container.toJSON())).toContain('AnalyticsFixture');
    expect(mockListen).not.toHaveBeenCalled();
  });
  it('keeps the email field read-only', () => {
    const field = nodes().find(node => node.type === String(WebField) && node.props.accessibilityLabel === 'Email address')!;
    expect(field.props.editable).toBe(false); expect(field.props.value).toBe('fixture@example.test');
  });
  it('saves the displayed name through the existing account action', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await act(async () => { nodes().find(node => node.type === String(WebButton) && node.props.label === 'Save profile')!.props.onPress(); }); expect(mockSave).toHaveBeenCalledWith('Fixture Person'); alert.mockRestore();
  });
  it('requires confirmation before signing out', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    nodes().find(node => node.type === String(WebButton) && node.props.label === 'Sign out')!.props.onPress();
    expect(alert).toHaveBeenCalledWith('Sign out?', expect.any(String), expect.any(Array)); expect(mockSignOut).not.toHaveBeenCalled(); alert.mockRestore();
  });
  it('does not save incomplete prayer location settings', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    nodes().find(node => node.type === String(WebButton) && node.props.label === 'Save prayer location')!.props.onPress();
    expect(alert).toHaveBeenCalledWith('Complete the location', expect.any(String)); expect(mockUpdate).not.toHaveBeenCalled(); alert.mockRestore();
  });
  it('changes appearance using the shared persistent state action', () => {
    nodes().find(node => node.type === String(ProfileSelect) && node.props.label === 'Color theme')!.props.onChange('dark');
    expect(mockUpdate).toHaveBeenCalled(); expect(mockState.appearance).toBe('dark');
  });
  it('saves Hijri adjustment without changing location, dated records or account fields',()=>{
    mockState.profile.location={city:'Mumbai',country:'India',method:3};const before=JSON.parse(JSON.stringify(mockState));
    const select=nodes().find(node=>node.type===String(ProfileSelect)&&node.props.label==='Hijri date adjustment')!;
    select.props.onChange('1');expect(mockState.profile.hijriAdjustment).toBe(1);
    expect(mockState).toEqual({...before,profile:{...before.profile,hijriAdjustment:1}});
    select.props.onChange('99');expect(mockState.profile.hijriAdjustment).toBe(0);
  });

});

