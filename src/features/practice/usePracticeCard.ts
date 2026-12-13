import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import type { TrackerState } from '../../types/tracker';
import type { JourneyAccess } from '../../config/featureFlags';
import {readPracticeTestTime,subscribePracticeTestTime,practiceTestVersion} from './testTime';
import { practiceManifest } from './manifest';
import { practiceIdentity } from './environment';
import { resolveCoreWindowEligibility } from './eligibility';
import { normalizeProviderTimings } from './normalizeProviderTimings';
import { evaluateWindows, type WindowScheduleInput, type WindowInstance } from './windows';
import { readPractice, confirmPractice, undoPractice } from './records';
import { resolvePracticePreferences } from './preferences';
import { selectPracticeWindowState } from './selectors';
import { readJourney, dismissJourney } from '../journey/preferences';
import { lookupPracticeEntry, registerPracticeEntry, practiceDismissalId } from './practiceNavigation';
export type PracticeInputs={state:TrackerState;owner:string|null;ready:boolean;access:JourneyAccess;schedule?:WindowScheduleInput;routeReference?:unknown;commitState:(change:(draft:TrackerState)=>void)=>Promise<void>};
export function selectPractice(input:PracticeInputs,now:number){
 if(!input.ready||!input.owner||!input.access.spiritualJourneyEnabled||!input.access.eligible)return null;
 let stored;try{stored=readPractice(input.state);}catch{return {unsupported:true as const};}
 const identity=practiceIdentity();
 const entry=input.routeReference===undefined?undefined:lookupPracticeEntry(input.routeReference,input.owner);
 if(input.routeReference!==undefined&&!entry)return null;
 const schedule=entry?.schedule??input.schedule;if(!schedule)return null;
 const prefs=resolvePracticePreferences(input.state);
 // Gate before parsing provider input; publication metadata always comes from the actual manifest.
 const eligible=practiceManifest.collections.filter(collection=>resolveCoreWindowEligibility({windowId:collection.collectionId,environmentIdentity:identity,journey:input.access,manifestReview:practiceManifest,collectionReview:collection,itemReviews:practiceManifest.items.filter(i=>i.collections.includes(collection.collectionId)),variantReview:collection.variantReview}).mayRender);
 if(!eligible.length)return null;
 const timings=normalizeProviderTimings(schedule.timings);if(!timings)return null;
 const normalized={...schedule,timings};
 for(const window of evaluateWindows(normalized,now)){
  if(window.status!=='active'||!prefs[window.windowId].enabled||!eligible.some(c=>c.collectionId===window.windowId)||entry&&JSON.stringify(entry.window)!==JSON.stringify(window))continue;
  if(readJourney(input.state.journey,now).dismissals.some(d=>d.recommendationId===practiceDismissalId(window)))continue;
  const status=selectPracticeWindowState(input.state,window,true);if(status!=='not-started'&&status!=='confirmed')continue;
  const collection=practiceManifest.collections.find(c=>c.collectionId===window.windowId)!;
  const hasProgress=collection.itemKeys.some(key=>{const item=practiceManifest.items.find(i=>i.itemKey===key)!;const alias=item.legacyAliases[window.windowId];return !!alias&&Number(input.state.adhkarCounts[window.localDate]?.[alias])>0;});
  const draft=resolveCoreWindowEligibility({windowId:window.windowId,environmentIdentity:identity,journey:input.access,manifestReview:practiceManifest,collectionReview:collection,itemReviews:practiceManifest.items.filter(i=>i.collections.includes(collection.collectionId)),variantReview:collection.variantReview}).requiresDraftLabel;
  const progress=input.state.quran.progress;
  const quran=prefs.quranResumeInCard&&progress&&Number.isInteger(progress.surahId)&&progress.surahId>=1&&progress.surahId<=114&&Number.isInteger(progress.ayah)&&progress.ayah>0?progress:undefined;
  const sourceReferences=[...new Set(practiceManifest.items.filter(i=>i.collections.includes(window.windowId)).flatMap(i=>i.sourceReference?[i.sourceReference]:[]))];
  return {unsupported:false as const,sourceReferences,window,schedule:normalized,status,hasProgress,draft,quran,linkedIntentionId:prefs[window.windowId].linkedIntentionId,record:stored?.windows?.[window.localDate+'|'+window.windowId]};
 }
 return null;
}
export function usePracticeCard(input:PracticeInputs){
 const [focused,setFocused]=useState(false),[active,setActive]=useState(AppState.currentState==='active'),[,tick]=useState(0);
 const enabled=input.ready&&!!input.owner&&input.access.spiritualJourneyEnabled&&input.access.eligible;
 useFocusEffect(useCallback(()=>{if(!enabled)return;setFocused(true);return()=>setFocused(false);},[enabled]));
 useEffect(()=>{if(!enabled||!focused)return;setActive(AppState.currentState==='active');const sub=AppState.addEventListener('change',s=>{setActive(s==='active');if(s==='active')tick(v=>v+1);});return()=>sub.remove();},[enabled,focused]);
 useEffect(()=>{if(!enabled||!focused||!active)return;const timer=setInterval(()=>tick(v=>v+1),30000);return()=>clearInterval(timer);},[enabled,focused,active]);
 useSyncExternalStore(enabled&&focused&&active?subscribePracticeTestTime:()=>()=>{},practiceTestVersion,practiceTestVersion);
 const testTime=enabled&&focused&&active?readPracticeTestTime(input.owner,input.access):undefined;
 const effective=testTime?{...input,schedule:testTime.schedule}:input;
 const now=testTime?.nowInstant??Date.now();
 const latest=useRef(input);latest.current=input;const owner=input.owner;
 const model=enabled&&focused&&active?selectPractice(effective,now):null;
 const displayedModel=model&&!model.unsupported?{...model,testTime:!!testTime}:model;
 const busy=useRef(false);
 const run=async(kind:'confirm'|'undo'|'dismiss',updateIntention=false)=>{
  if(busy.current)return false;busy.current=true;
  try{const value=latest.current;if(readPracticeTestTime(value.owner,value.access))throw Error();if(value.owner!==owner||!value.owner)throw Error();const live=selectPractice(value,Date.now());if(!live||live.unsupported)throw Error();
   await value.commitState(draft=>{if(latest.current.owner!==owner)throw Error();const current=selectPractice({...latest.current,state:draft},Date.now());if(!current||current.unsupported)throw Error();
    if(kind==='dismiss'){draft.journey=dismissJourney(draft.journey,{recommendationId:practiceDismissalId(current.window),expiresAt:current.window.endInstant},Date.now());return;}
    const next=kind==='undo'?undoPractice(draft,current.window.localDate+'|'+current.window.windowId,{ownerId:owner!,activeOwnerId:latest.current.owner!}):confirmPractice(draft,{ownerId:owner!,activeOwnerId:latest.current.owner!,environmentIdentity:practiceIdentity(),journey:value.access,contentVersion:practiceManifest.contentVersion,window:current.window,schedule:current.schedule,nowInstant:Date.now(),updateIntention});
    draft.practice=next.practice;draft.logs=next.logs;
   });return true;
  }finally{busy.current=false;}
 };
 const start=()=>{const value=latest.current;if(readPracticeTestTime(value.owner,value.access))return;if(value.owner!==owner)return;const current=selectPractice(value,Date.now());if(!current||current.unsupported)return;return registerPracticeEntry({owner:owner!,window:current.window,schedule:current.schedule});};
 return {model:displayedModel,confirm:(link=false)=>run('confirm',link),undo:()=>run('undo'),dismiss:()=>run('dismiss'),start};
}
