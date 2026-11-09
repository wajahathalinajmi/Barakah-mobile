import type { TrackerState } from '../../types/tracker';
import type { CoreWindowId } from './windowDefinitions';
import { readPractice, writePractice, PracticeError, type PracticePreferences } from './records';
export type ResolvedPracticePreferences={morning:{enabled:boolean;linkedIntentionId?:string;timingReference:'core'};evening:{enabled:boolean;linkedIntentionId?:string;timingReference:'core'};quranResumeInCard:boolean};
/** Absence is the stored default. Unknown versions are read as disabled, never changed. */
export function resolvePracticePreferences(state?:Pick<TrackerState,'practice'|'habits'>):ResolvedPracticePreferences {
 let prefs:PracticePreferences|undefined;
 try{prefs=state?readPractice(state)?.preferences:undefined;}catch{prefs=undefined;}
 const window=(id:CoreWindowId)=>({enabled:prefs?.[id]?.enabled===true,timingReference:'core' as const,...(typeof prefs?.[id]?.linkedIntentionId==='string'&&state?.habits.some(h=>h.id===prefs![id]!.linkedIntentionId)?{linkedIntentionId:prefs[id]!.linkedIntentionId}:{})});
 return {morning:window('morning'),evening:window('evening'),quranResumeInCard:prefs?.quranResumeInCard===true};
}
function update(state:TrackerState,change:(p:PracticePreferences)=>void):TrackerState {
 const namespace=readPractice(state)??{version:1};
 const p:PracticePreferences={...namespace.preferences,...(namespace.preferences?.morning?{morning:{...namespace.preferences.morning}}:{}),...(namespace.preferences?.evening?{evening:{...namespace.preferences.evening}}:{})};
 change(p);for(const id of ['morning','evening'] as const)if(p[id]&&!Object.keys(p[id]!).length)delete p[id];
 const next={...namespace};if(Object.keys(p).length)next.preferences=p;else delete next.preferences;
 if(state.practice===undefined&&Object.keys(next).length===1)return state;
 return writePractice(state,next);
}
function checkWindow(id:CoreWindowId){if(id!=='morning'&&id!=='evening')throw new PracticeError('window');}
export function setWindowEnabled(state:TrackerState,id:CoreWindowId,enabled:boolean):TrackerState {
 checkWindow(id);if(typeof enabled!=='boolean')throw new PracticeError('invalid-state');
 return update(state,p=>{const w:NonNullable<PracticePreferences[CoreWindowId]>={...p[id]};if(enabled)w.enabled=true;else delete w.enabled;p[id]=w;});
}
export function setLinkedIntention(state:TrackerState,id:CoreWindowId,intentionId?:string):TrackerState {
 checkWindow(id);if(intentionId!==undefined&&(typeof intentionId!=='string'||!state.habits.some(h=>h.id===intentionId)))throw new PracticeError('invalid-state');
 return update(state,p=>{const w:NonNullable<PracticePreferences[CoreWindowId]>={...p[id]};if(intentionId)w.linkedIntentionId=intentionId;else delete w.linkedIntentionId;p[id]=w;});
}
export function setQuranResumeInCard(state:TrackerState,enabled:boolean):TrackerState {
 if(typeof enabled!=='boolean')throw new PracticeError('invalid-state');return update(state,p=>{if(enabled)p.quranResumeInCard=true;else delete p.quranResumeInCard;});
}
export function resetPreferences(state:TrackerState):TrackerState {
 const namespace=readPractice(state);if(!namespace?.preferences)return state;const next={...namespace};delete next.preferences;return writePractice(state,next);
}
