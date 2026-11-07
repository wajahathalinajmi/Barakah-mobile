import React from 'react';
import { mount, act } from './mounted';
import { AppProvider, useApp } from '../src/state/AppProvider';
import { defaultTrackerState } from '../src/types/tracker';
import type { Root } from 'test-renderer';
let mockEvent: (_event: string, value: any) => void;
let mockInitialResolve: (value: any) => void;
const mockControllers: any[] = [];
jest.mock('expo-linking', () => ({ addEventListener: () => ({ remove() {} }), getInitialURL: async () => null }));
jest.mock('../src/services/supabase', () => ({ supabaseUrl: 'https://fixture.invalid', supabasePublicKey: 'public', supabase: { auth: {
  onAuthStateChange: (cb: typeof mockEvent) => { mockEvent = cb; return { data: { subscription: { unsubscribe() {} } } }; },
  getSession: () => new Promise(resolve => { mockInitialResolve = resolve; }),
} } }));
jest.mock('../src/services/trackerRepository', () => ({ toSharedTrackerState: (value: any) => value,
  createNativeTracker: (owner: string, token: () => Promise<string>, emit: (...args: any[]) => void) => {
    const controller = { owner, token, emit, start: jest.fn(async () => {}), dispose: jest.fn(), change: jest.fn(), flush: jest.fn(), waitForLocal: async () => {} };
    mockControllers.push(controller); return controller;
  },
}));
let visible: ReturnType<typeof useApp>;
function Probe() { visible = useApp(); return null; }
const session = (id: string) => ({ user: { id }, access_token: `${id}-token` });
let root: Root;
beforeEach(async () => { mockControllers.length = 0; root = await mount(<AppProvider><Probe /></AppProvider>); });
afterEach(async () => { await act(async () => root.unmount()); });
it('a late initial session cannot override a newer authentication event', async () => {
  await act(async () => { mockEvent('SIGNED_IN', session('B')); });
  await act(async () => { mockInitialResolve({ data: { session: session('A') } }); });
  expect(visible.session?.user.id).toBe('B'); expect(mockControllers.map(c => c.owner)).toEqual(['B']);
});
it('ignores stale hydration and rejects old bearer access after account switching', async () => {
  await act(async () => { mockEvent('SIGNED_IN', session('A')); }); const a = mockControllers[0];
  await expect(a.token()).resolves.toBe('A-token');
  await act(async () => { mockEvent('SIGNED_IN', session('B')); }); const b = mockControllers[1];
  const old = defaultTrackerState(); old.profile.displayName = 'private A';
  await act(async () => { a.emit(old, true, 'idle'); });
  expect(visible.state.profile.displayName).not.toBe('private A'); expect(a.dispose).toHaveBeenCalled();
  await expect(a.token()).rejects.toThrow('Account changed');
  const current = defaultTrackerState(); current.profile.displayName = 'B';
  await act(async () => { b.emit(current, true, 'idle'); });
  expect(visible.state.profile.displayName).toBe('B');
});
it('same-owner token refresh does not replace the active queue', async () => {
  await act(async () => { mockEvent('SIGNED_IN', session('A')); });
  await act(async () => { mockEvent('TOKEN_REFRESHED', { ...session('A'), access_token: 'refreshed' }); });
  expect(mockControllers).toHaveLength(1); await expect(mockControllers[0].token()).resolves.toBe('refreshed');
});
it('unsupported future preservation data reports recovery without throwing or changing the controller',async()=>{
  await act(async()=>{mockEvent('SIGNED_IN',session('A'));});
  const controller=mockControllers[0];const value=defaultTrackerState();
  (value.quran as any).bookmarkArchive={version:99,records:[]};
  await act(async()=>{controller.emit(value,true,'idle');});
  expect(visible.syncStatus).toBe('error');expect(visible.syncError).toMatch(/archive version/);
  expect(controller.change).not.toHaveBeenCalled();expect(controller.dispose).not.toHaveBeenCalled();
});

it('commitState rejects unready edits instead of acknowledging them',async()=>{await expect(visible.commitState(d=>{d.profile.displayName='not accepted';})).rejects.toThrow('not ready');});
it('commitState waits for original owner local durability and rejects owner switches',async()=>{await act(async()=>mockEvent('SIGNED_IN',session('A')));const a=mockControllers[0];await act(async()=>a.emit(defaultTrackerState(),true,'idle'));let release!:()=>void;a.waitForLocal=()=>new Promise<void>(r=>release=r);const saved=visible.commitState(d=>{d.profile.displayName='A edit';});await act(async()=>mockEvent('SIGNED_IN',session('B')));release();await expect(saved).rejects.toThrow('Account changed');expect(a.change).toHaveBeenCalledTimes(1);expect(mockControllers[1].change).not.toHaveBeenCalled();});
