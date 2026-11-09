import React from 'react';
import {useApp} from '../../state/AppProvider';
import {resolveJourneyFlag} from '../../config/featureFlags';
import {readJourney} from '../journey/preferences';
import {usePracticeCard} from './usePracticeCard';
import {lookupPracticeEntry} from './practiceNavigation';
import {PracticeCard} from './PracticeCard';
import {DhikrSection} from '../learn/DhikrSection';
export function PracticeLearnEntry({reference,onNavigate,fallbackMode,entry}:{reference:unknown;onNavigate:()=>void;fallbackMode?:'morning'|'evening';entry?:string}){
 const {state,session,loading,commitState,syncStatus}=useApp(),now=Date.now(),read=readJourney(state.journey,now);
 const access=resolveJourneyFlag({session,ownerId:session?.user.id??null,ready:!loading,now,optedIn:read.preferences.enabled,supported:read.supported,developmentRuntime:typeof __DEV__!=='undefined'&&__DEV__});
 if(!access.eligible||!access.spiritualJourneyEnabled)return <DhikrSection initialMode={fallbackMode} entry={entry} onNavigate={onNavigate}/>;
 return <ActivePracticeLearnEntry reference={reference} onNavigate={onNavigate} fallbackMode={fallbackMode} entry={entry} input={{state,owner:session?.user.id??null,ready:!loading,access,routeReference:reference,commitState}} syncStatus={syncStatus}/>;
}
function ActivePracticeLearnEntry({reference,onNavigate,fallbackMode,entry,input,syncStatus}:{reference:unknown;onNavigate:()=>void;fallbackMode?:'morning'|'evening';entry?:string;input:Parameters<typeof usePracticeCard>[0];syncStatus:string}){
 const controller=usePracticeCard(input);
 if(!controller.model&&lookupPracticeEntry(reference,input.owner))return null;
 if(!controller.model||controller.model.unsupported)return <DhikrSection initialMode={fallbackMode} entry={entry} onNavigate={onNavigate}/>;
 const model=controller.model;
 return <><DhikrSection initialMode={model.window.windowId} entry={String(reference)} onNavigate={onNavigate} practiceContext={{localDate:model.window.localDate,mode:model.window.windowId}}/><PracticeCard key={input.owner} controller={controller} syncStatus={syncStatus} completionOnly onStart={()=>{}}/></>;
}
