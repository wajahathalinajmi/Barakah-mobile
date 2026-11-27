import React from 'react';
import {mount,act} from './mounted';
import {AppProvider,useApp} from '../src/state/AppProvider';
import {defaultTrackerState} from '../src/types/tracker';
import {freezeAccount} from '../src/features/account/lifecycle';
let mockEvent:(_:string,s:any)=>void;let mockPending:string|null=null;const mockControllers:any[]=[];const mockSignOut=jest.fn(async()=>({error:null}));
jest.mock('expo-linking',()=>({addEventListener:()=>({remove(){}}),getInitialURL:async()=>null}));
jest.mock('../src/features/account/pendingDeletion',()=>({pendingDeletionOwner:async(owner?:string)=>owner&&mockPending!==owner?null:mockPending}));
jest.mock('../src/features/account/AccountActions',()=>({AccountRecovery:()=>null}));
jest.mock('../src/services/supabase',()=>({supabaseUrl:'https://fixture.invalid',supabasePublicKey:'public',supabase:{auth:{onAuthStateChange:(f:any)=>{mockEvent=f;return {data:{subscription:{unsubscribe(){}}}};},getSession:async()=>({data:{session:null}}),signOut:()=>mockSignOut()}}}));
jest.mock('../src/services/trackerRepository',()=>({toSharedTrackerState:(s:any)=>s,createNativeTracker:(owner:string,token:any,emit:any)=>{const c={owner,emit,dispose:jest.fn(),start:jest.fn(),change:jest.fn(),waitForLocal:jest.fn(async()=>{}),flush:jest.fn()};mockControllers.push(c);return c;}}));
let app:ReturnType<typeof useApp>;function Probe(){app=useApp();return null;}
it('ordinary sign-out still waits for local writes, signs out and never invokes deletion freeze',async()=>{mockPending=null;mockControllers.length=0;const root=await mount(<AppProvider><Probe/></AppProvider>);await act(async()=>mockEvent('SIGNED_IN',{user:{id:'ordinary'},access_token:'synthetic'}));const c=mockControllers[0];await act(async()=>c.emit(defaultTrackerState(),true,'idle'));await act(async()=>app.signOut());expect(c.waitForLocal).toHaveBeenCalled();expect(mockSignOut).toHaveBeenCalledTimes(1);expect(c.dispose).not.toHaveBeenCalled();await act(async()=>root.unmount());});
it('startup pending owner never creates a sync controller',async()=>{mockPending='pending';mockControllers.length=0;const root=await mount(<AppProvider><Probe/></AppProvider>);await act(async()=>mockEvent('SIGNED_IN',{user:{id:'pending'},access_token:'synthetic'}));expect(mockControllers).toHaveLength(0);await act(async()=>root.unmount());mockPending=null;});
it('freezing disposes the active owner and blocks late local changes',async()=>{mockPending=null;mockControllers.length=0;const root=await mount(<AppProvider><Probe/></AppProvider>);await act(async()=>mockEvent('SIGNED_IN',{user:{id:'freezing'},access_token:'synthetic'}));const c=mockControllers[0];await act(async()=>c.emit(defaultTrackerState(),true,'idle'));await act(async()=>freezeAccount('freezing'));expect(c.dispose).toHaveBeenCalled();await expect(app.commitState(d=>{d.profile.displayName='no';})).rejects.toThrow();expect(c.change).not.toHaveBeenCalled();await act(async()=>root.unmount());});
