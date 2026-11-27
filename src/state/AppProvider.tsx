import {confirmSyncAuthFailure} from '../features/account/syncAuthFailure';
import {signOutWithStatusProofCleanup} from '../features/account/signOutProofCleanup';
import {rememberAccountStatusProof,forgetAccountStatusProof} from '../features/account/accountStatusProofs';
import {startDeletionWatch} from '../features/account/startDeletionWatch';
import {pendingDeletionOwner} from '../features/account/pendingDeletion';
import {isAccountFrozen,registerAccountLifecycle,subscribeAccountFreeze} from '../features/account/lifecycle';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Linking from 'expo-linking';
import Constants from 'expo-constants';
import {recoveryCredentials} from '@/services/recoveryLinks';
import type { AuthSession as Session } from '@supabase/supabase-js';
import { supabase, supabasePublicKey, supabaseUrl } from '@/services/supabase';
import { createNativeTracker, toSharedTrackerState, type SyncStatus } from '@/services/trackerRepository';
import type { TrackerSession } from '@/services/trackerSession';
import { defaultTrackerState, normalizeTrackerState, type TrackerState } from '@/types/tracker';

type ContextValue = {
  accountOwner:()=>string|null;
  session: Session | null; state: TrackerState; loading: boolean; syncStatus: SyncStatus; syncError?: string;
  updateState: (change: (draft: TrackerState) => void) => void;
  commitState:(change:(draft:TrackerState)=>void)=>Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  signOut: () => Promise<void>; saveDisplayName: (name: string) => Promise<void>;
};
const AppContext = createContext<ContextValue | null>(null);
export function AppProvider({ children }: React.PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [state, setState] = useState<TrackerState>(defaultTrackerState);
  const [loading, setLoading] = useState(true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncError, setSyncError] = useState<string>();
  const [deletionOwner,setDeletionOwner]=useState<string|null>(null);
  const auth = useRef<Session | null>(null);
  const tracker = useRef<TrackerSession | null>(null);
  const syncAuthProbes=useRef(new Set<string>());
  const currentState = useRef(state);
  const accountOwner=useCallback(()=>auth.current?.user.id??null,[]);
  useEffect(()=>subscribeAccountFreeze(()=>{const owner=auth.current?.user.id;if(owner&&isAccountFrozen(owner))setDeletionOwner(owner);}),[]);
  useEffect(()=>startDeletionWatch(supabaseUrl+'/functions/v1/delete-account',supabasePublicKey,accountOwner),[accountOwner]);
  const adoptSession = useCallback((next: Session | null) => {
    if (auth.current?.user.id !== next?.user.id) {
      // Invalidate synchronously in the auth event, before React runs effects.
      tracker.current?.dispose(); tracker.current = null;
      currentState.current = defaultTrackerState(); setState(currentState.current);
      setLoading(!!next); setSyncStatus('idle'); setSyncError(undefined);
    }
    if(next?.user.id&&next.access_token)void rememberAccountStatusProof(next.user.id,next.access_token).catch(()=>{/* No deletion inference on storage failure. */});
    auth.current = next; setSession(next); setAuthReady(true);
  }, []);
  useEffect(() => {
    let active = true; let authEvents = 0;
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => { authEvents++; if (active) adoptSession(next); });
    const beforeRead = authEvents;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active || authEvents !== beforeRead) return;
      if (error) { setSyncError(error.message); setSyncStatus('error'); }
      adoptSession(data.session);
    }).catch(error => { if (active && authEvents === beforeRead) { adoptSession(null); setSyncStatus('error'); setSyncError(String(error)); } });
    const handleLink = async (url: string | null) => {
      if (!url) return;
      try {
        const scheme=Constants.expoConfig?.scheme??'barakah';
        const credentials=recoveryCredentials(url,Array.isArray(scheme)?scheme:[scheme]);
        if(credentials?.kind==='code')await supabase.auth.exchangeCodeForSession(credentials.code);
        else if(credentials?.kind==='tokens')await supabase.auth.setSession({access_token:credentials.access_token,refresh_token:credentials.refresh_token});
      } catch { /* recovery screen handles invalid links; link origin validation is handled by recoveryLinks */ }
    };
    const links = Linking.addEventListener('url', ({ url }) => { void handleLink(url); });
    void Linking.getInitialURL().then(handleLink);
    return () => { active = false; listener.subscription.unsubscribe(); links.remove(); tracker.current?.dispose(); tracker.current = null; };
  }, [adoptSession]);
  useEffect(() => {
    if (!authReady) return;
    const owner = session?.user.id;
    if (!owner) { setLoading(false);void pendingDeletionOwner().then(setDeletionOwner).catch(()=>{setSyncStatus('error');setSyncError('Deletion recovery needs attention.');});return; }
    setLoading(true);
    let cancelled=false;let cleanup:undefined|(()=>void);
    void(async()=>{
    try{if(await pendingDeletionOwner(owner)||isAccountFrozen(owner)){if(!cancelled)setDeletionOwner(owner);return;}}catch{setSyncError('Deletion recovery needs attention.');return;}
    if(cancelled||auth.current?.user.id!==owner)return;
    setDeletionOwner(null);
    const controller = createNativeTracker(owner, async () => {
      const current = auth.current;
      if (current?.user.id !== owner || !current.access_token) throw new Error('Account changed; old sync cancelled.');
      return current.access_token;
    }, (value, ready, status, error) => {
      if (tracker.current !== controller || auth.current?.user.id !== owner) return;
      try { currentState.current = normalizeTrackerState(value); setState(currentState.current); }
      catch (failure) { setLoading(false); setSyncStatus('error'); setSyncError(failure instanceof Error ? failure.message : 'Saved data needs recovery. Storage has not been cleared.'); return; }
      setLoading(!ready); setSyncStatus(status); setSyncError(error);
      if(status==='error'&&!syncAuthProbes.current.has(owner)&&(!AppState.currentState||AppState.currentState==='active')){
        const token=auth.current?.access_token;
        if(token){syncAuthProbes.current.add(owner);void confirmSyncAuthFailure(supabase.auth,token,()=>tracker.current===controller&&auth.current?.user.id===owner&&auth.current.access_token===token).finally(()=>{syncAuthProbes.current.delete(owner);});}
      }
    });
    tracker.current = controller;
    const unregister=registerAccountLifecycle(owner,{async freeze(){controller.dispose();if(tracker.current===controller)tracker.current=null;await controller.waitForLocal().catch(()=>{});}});
    void controller.start();
    cleanup=()=>{unregister();controller.dispose();if(tracker.current===controller)tracker.current=null;};
    })();
    return()=>{cancelled=true;cleanup?.();};
  }, [authReady, session?.user.id]);
  const applyLocalChange=useCallback((change:(draft:TrackerState)=>void)=>{
    const original=tracker.current;const owner=auth.current?.user.id;
    if(loading||!original||!owner||isAccountFrozen(owner))throw Error('Your saved space is not ready. Your text has not been cleared.');
    const draft=normalizeTrackerState(JSON.parse(JSON.stringify(currentState.current)));
    change(draft);original.change(toSharedTrackerState(draft));return {original,owner};
  },[loading]);
  const updateState=useCallback((change:(draft:TrackerState)=>void)=>{
    try{applyLocalChange(change);}catch(error){setSyncStatus('error');setSyncError(error instanceof Error?error.message:'Changes need review before saving.');}
  },[applyLocalChange]);
  const commitState=useCallback(async(change:(draft:TrackerState)=>void)=>{
    const {original,owner}=applyLocalChange(change);await original.waitForLocal();
    if(tracker.current!==original||auth.current?.user.id!==owner)throw Error('Account changed. Your original account keeps its pending work.');
  },[applyLocalChange]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', next => { if (next === 'active') void tracker.current?.flush(); });
    return () => sub.remove();
  }, []);
  const signIn = useCallback(async (email: string, password: string) => { const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password }); if (error) throw error; }, []);
  const signUp = useCallback(async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password, options: { data: { full_name: name.trim() } } }); if (error) throw error; return Boolean(data.session);
  }, []);
  const requestPasswordReset = useCallback(async (email: string) => { const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: Linking.createURL('reset-password') }); if (error) throw error; }, []);
  // Bind account mutations to the bearer token captured at the user's action.
  const updateAccount = useCallback(async (attributes: Record<string, unknown>) => {
    const original = auth.current; if (!original) throw new Error('Sign in to update your account.');
    const response = await fetch(`${supabaseUrl}/auth/v1/user`, { method: 'PUT', headers: { apikey: supabasePublicKey, Authorization: `Bearer ${original.access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(attributes) });
    const user = await response.json(); if (!response.ok) throw new Error(user.msg || user.message || 'Could not update account.');
    if (auth.current?.user.id !== original.user.id || user.id !== original.user.id) throw new Error('Account changed while the request was running.');
    adoptSession({ ...auth.current, user }); return user;
  }, [adoptSession]);
  const updatePassword = useCallback(async (password: string) => { await updateAccount({ password }); }, [updateAccount]);
  const signOut = useCallback(async () => { const owner = auth.current?.user.id; await tracker.current?.waitForLocal(); if (auth.current?.user.id !== owner) return; const { error } = await supabase.auth.signOut(); if (error) throw error; }, []);
  const accountSignOut=useCallback(()=>signOutWithStatusProofCleanup(auth.current?.user.id??null,signOut,forgetAccountStatusProof),[signOut]);
  const saveDisplayName = useCallback(async (name: string) => {
    const original = tracker.current; await updateAccount({ data: { full_name: name.trim() } });
    if (original !== tracker.current) throw new Error('Account changed while saving the profile.');
    updateState(draft => { draft.profile = { ...draft.profile, displayName: name.trim() }; });
  }, [updateAccount, updateState]);
  const value = useMemo(() => ({ accountOwner, session, state, loading, syncStatus, syncError, updateState, commitState, signIn, signUp, requestPasswordReset, updatePassword, signOut:accountSignOut, saveDisplayName }), [session, state, loading, syncStatus, syncError, updateState, signIn, signUp, requestPasswordReset, updatePassword, accountSignOut, saveDisplayName]);
  const content=deletionOwner?React.createElement(require('../features/account/AccountActions').AccountRecovery,{owner:deletionOwner,onFinish:()=>setDeletionOwner(null)}):children;
  return <AppContext.Provider value={value}>{content}</AppContext.Provider>;
}
export function useApp() { const value = useContext(AppContext); if (!value) throw new Error('useApp must be used inside AppProvider'); return value; }

