import React,{useRef,useState} from 'react';
import {Switch,View} from 'react-native';
import {useApp} from '../../state/AppProvider';
import type {JourneyAccess} from '../../config/featureFlags';
import {HomePanel,HomeText} from '../home/ApprovedHomeUI';
import {resolveCoreWindowEligibility} from './eligibility';
import {practiceIdentity} from './environment';
import {practiceManifest} from './manifest';
import {readPractice} from './records';
import {resolvePracticePreferences,setWindowEnabled,setLinkedIntention,setQuranResumeInCard,resetPreferences} from './preferences';
import type {CoreWindowId} from './windowDefinitions';
import {practiceCopy as copy} from './practiceCopy';
import {PracticeAction} from './PracticeCard';
export function PracticeSettings({access}:{access:JourneyAccess}){
 const {state,session,commitState,loading}=useApp(),owner=session?.user.id,current=useRef(owner);current.current=owner;
 const currentAccess=useRef(access);currentAccess.current=access;
 const [pending,setPending]=useState<{window:CoreWindowId;id:string}>(),[choosing,setChoosing]=useState<CoreWindowId>(),[error,setError]=useState(false),[affect,setAffect]=useState(false);const busy=useRef(false);
 const eligible=(id:CoreWindowId)=>{const collection=practiceManifest.collections.find(c=>c.collectionId===id)!;return resolveCoreWindowEligibility({windowId:id,environmentIdentity:practiceIdentity(),journey:access,manifestReview:practiceManifest,collectionReview:collection,itemReviews:practiceManifest.items.filter(i=>i.collections.includes(id)),variantReview:collection.variantReview}).mayRender;};
 if(loading||!owner||!access.spiritualJourneyEnabled||!(['morning','evening'] as const).some(eligible))return null;
 try{readPractice(state);}catch{return <HomePanel><HomeText>{copy.unsupported}</HomeText></HomePanel>;}
 const prefs=resolvePracticePreferences(state);
 const write=async(fn:(s:typeof state)=>typeof state)=>{if(busy.current)return;busy.current=true;try{if(current.current!==owner||!currentAccess.current.spiritualJourneyEnabled||!currentAccess.current.eligible)throw Error();await commitState(d=>{if(current.current!==owner||!currentAccess.current.spiritualJourneyEnabled||!currentAccess.current.eligible)throw Error();d.practice=fn(d).practice;});setError(false);}catch{setError(true);}finally{busy.current=false;}};
 return <HomePanel><HomeText accessibilityRole="header">{copy.settings}</HomeText>
 {(['morning','evening'] as const).filter(eligible).map(id=><View key={id}>
  <View style={{minHeight:44,flexDirection:'row',alignItems:'center',gap:8}}><HomeText style={{flex:1}}>{id==='morning'?copy.enabledMorning:copy.enabledEvening}</HomeText><Switch accessibilityRole="switch" accessibilityLabel={id==='morning'?copy.enabledMorning:copy.enabledEvening} style={{minWidth:44,minHeight:44}} value={prefs[id].enabled} onValueChange={v=>void write(s=>setWindowEnabled(s,id,v))}/></View>
  <PracticeAction label={id==='morning'?copy.linkMorning:copy.linkEvening} onPress={()=>setChoosing(v=>v===id?undefined:id)}/>
  {choosing===id&&<View><PracticeAction label={copy.none} selected={!prefs[id].linkedIntentionId} onPress={()=>void write(s=>setLinkedIntention(s,id))}/>{state.habits.map(h=><PracticeAction key={h.id} label={h.name} selected={prefs[id].linkedIntentionId===h.id} onPress={()=>{setAffect(false);setPending({window:id,id:h.id});}}/>)}</View>}
 </View>)}
 {pending&&<View><HomeText>{copy.linkDisclosure}</HomeText><PracticeAction label={copy.affect} expanded={affect} onPress={()=>setAffect(v=>!v)}/>{affect&&<HomeText>{copy.linkDetail}</HomeText>}<PracticeAction label={copy.acceptLink} onPress={()=>{const value=pending;setPending(undefined);void write(s=>setLinkedIntention(s,value.window,value.id));}}/><PracticeAction label={copy.cancel} onPress={()=>setPending(undefined)}/></View>}
 <View style={{minHeight:44,flexDirection:'row',alignItems:'center',gap:8}}><HomeText style={{flex:1}}>{copy.quranSetting}</HomeText><Switch accessibilityRole="switch" accessibilityLabel={copy.quranSetting} style={{minWidth:44,minHeight:44}} value={prefs.quranResumeInCard} onValueChange={v=>void write(s=>setQuranResumeInCard(s,v))}/></View>
 <PracticeAction label={copy.reset} onPress={()=>void write(resetPreferences)}/>{error&&<HomeText accessibilityLiveRegion="polite">{copy.saveError}</HomeText>}
 </HomePanel>;
}
