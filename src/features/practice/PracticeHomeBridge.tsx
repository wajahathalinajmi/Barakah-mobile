import React,{useEffect} from 'react';
import { useRouter } from 'expo-router';
import { usePracticeCard,type PracticeInputs } from './usePracticeCard';
import { PracticeCard } from './PracticeCard';
import {resolvePracticePreferences} from './preferences';
import {readPractice} from './records';
import {practiceIdentity} from './environment';
import {practiceManifest} from './manifest';
import {resolveCoreWindowEligibility} from './eligibility';
import {HomePanel,HomeText} from '../home/ApprovedHomeUI';
import {practiceCopy} from './practiceCopy';
type Props={input:PracticeInputs;syncStatus:string;onVisibility:(v:boolean)=>void;onResumeQuran:()=>void};
export function PracticeHomeBridge(props:Props){
 const {input}=props;
 if(!input.ready||!input.owner||!input.access.eligible||!input.access.spiritualJourneyEnabled)return null;
 let unsupported=false;try{readPractice(input.state);}catch{unsupported=true;}
 const prefs=resolvePracticePreferences(input.state);
 if(!unsupported&&!prefs.morning.enabled&&!prefs.evening.enabled)return null;
 const identity=practiceIdentity();
 const eligible=practiceManifest.collections.some(collection=>resolveCoreWindowEligibility({windowId:collection.collectionId,environmentIdentity:identity,journey:input.access,manifestReview:practiceManifest,collectionReview:collection,itemReviews:practiceManifest.items.filter(i=>i.collections.includes(collection.collectionId)),variantReview:collection.variantReview}).mayRender);
 if(!eligible)return null;
 if(unsupported)return <HomePanel><HomeText>{practiceCopy.unsupported}</HomeText></HomePanel>;
 return <ActivePracticeHomeBridge {...props}/>;
}

function ActivePracticeHomeBridge({input,syncStatus,onVisibility,onResumeQuran}:Props){
 const router=useRouter(),controller=usePracticeCard(input),visible=!!controller.model&&!controller.model.unsupported;
 useEffect(()=>{onVisibility(visible);return()=>onVisibility(false);},[visible,onVisibility]);
 return <PracticeCard key={input.owner} controller={controller} syncStatus={syncStatus} onResumeQuran={onResumeQuran} onStart={practice=>router.push({pathname:'/learn',params:{section:'dhikr',practice}})}/>;
}
