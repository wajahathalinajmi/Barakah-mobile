import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useApp } from '../../state/AppProvider';
import { resolveJourneyFlag } from '../../config/featureFlags';
import { cachedQuranChapters, fetchQuranChapters } from '../../services/quranChapters';
import { readJourney } from './preferences';
import { homeJourney } from './homeIntegration';
import type { PrayerEnvelope } from './types';
export function useSpiritualJourney(selectedDate:string,prayerSchedules:readonly PrayerEnvelope[]) {
 const {state,session,loading}=useApp();
 const [focused,setFocused]=useState(false);
 useFocusEffect(useCallback(()=>{setFocused(true);return()=>setFocused(false);},[]));
 // State schedules refreshes; never reuse its old clock for render-time eligibility.
 const [,setNow]=useState(Date.now),[chapters,setChapters]=useState(cachedQuranChapters);
 const now=Date.now();
 const [active,setActive]=useState(AppState.currentState==='active');
 const read=readJourney(state.journey,now);
 const enabled=resolveJourneyFlag({session,ownerId:session?.user.id??null,ready:!loading,now,optedIn:read.preferences.enabled,supported:read.supported,developmentRuntime:typeof __DEV__!=='undefined'&&__DEV__}).spiritualJourneyEnabled;
 useEffect(()=>{if(!enabled||!focused)return;setActive(AppState.currentState==='active');const sub=AppState.addEventListener('change',v=>{setActive(v==='active');setNow(Date.now());});return()=>sub.remove();},[enabled,focused]);
 useEffect(()=>{if(!enabled||!focused||!active)return;setNow(Date.now());const timer=setInterval(()=>setNow(Date.now()),15000);return()=>clearInterval(timer);},[enabled,focused,active]);
 useEffect(()=>{if(!enabled||!focused||!active||!read.preferences.categories.quran)return;const abort=new AbortController();void fetchQuranChapters(abort.signal).then(value=>{if(!abort.signal.aborted)setChapters(value);}).catch(()=>{});return()=>abort.abort();},[enabled,focused,active,read.preferences.categories.quran]);
 if(!enabled||!focused||!active)return {};
 let zone='';try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch{return {};}
 return homeJourney({state,session,ownerId:session?.user.id??null,ready:!loading,now,selectedDate,timeZone:zone,recordsTimeZone:zone,prayerSchedules,quranChapters:chapters??[],content:{morningAdhkar:true,eveningAdhkar:true,reflection:true},developmentRuntime:typeof __DEV__!=='undefined'&&__DEV__});
}
