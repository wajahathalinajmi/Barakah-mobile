import React,{useEffect,useRef,useState} from 'react';
import { AccessibilityInfo,Pressable,View } from 'react-native';
import { HomePanel,HomeText,useHomeColors } from '../home/ApprovedHomeUI';
import { practiceCopy as copy } from './practiceCopy';
import type { usePracticeCard } from './usePracticeCard';
export type PracticeController=ReturnType<typeof usePracticeCard>;
export function PracticeAction({label,onPress,selected,disabled,expanded}:{label:string;onPress:()=>void;selected?:boolean;disabled?:boolean;expanded?:boolean}){
 const c=useHomeColors();return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{...(selected===undefined?{}:{selected}),disabled:!!disabled,...(expanded===undefined?{}:{expanded})}} disabled={disabled} onPress={disabled?undefined:onPress} style={{minHeight:44,minWidth:44,paddingVertical:10,paddingHorizontal:8,justifyContent:'center',borderRadius:8,backgroundColor:selected?c.elevated:'transparent'}}><HomeText style={{fontSize:12,lineHeight:18}}>{label}</HomeText></Pressable>;
}
export function PracticeCard({controller,syncStatus,onStart,onResumeQuran,completionOnly=false}:{controller:PracticeController;syncStatus:string;onStart:(ref:string)=>void;onResumeQuran?:()=>void;completionOnly?:boolean}){
 const c=useHomeColors(),model=controller.model;
 const [confirm,setConfirm]=useState(false),[link,setLink]=useState(false),[options,setOptions]=useState(false),[detail,setDetail]=useState<'why'|'source'>(),[error,setError]=useState(false),[undoNote,setUndoNote]=useState(false),[affect,setAffect]=useState(false);
 const ownerKey=model&&!model.unsupported?model.window.localDate+'|'+model.window.windowId:'';
 useEffect(()=>{setConfirm(false);setLink(false);setOptions(false);setDetail(undefined);setError(false);setUndoNote(false);setAffect(false);},[ownerKey]);
 const inFlight=useRef(false);
 const save=async(action:'confirm'|'undo'|'dismiss')=>{
  if(inFlight.current)return;inFlight.current=true;setError(false);
  try{const wrote=!!model&&!model.unsupported&&model.record?.link?.wroteLog;const ok=await (action==='confirm'?controller.confirm(link):action==='undo'?controller.undo():controller.dismiss());if(!ok)return;
   setConfirm(false);setLink(false);if(action==='undo'&&wrote)setUndoNote(true);
   AccessibilityInfo.announceForAccessibility(action==='confirm'?copy.saved:action==='undo'?copy.removed:copy.dismissed);
  }catch{setError(true);}finally{inFlight.current=false;}
 };
 if(!model)return null;
 if(model.unsupported)return <HomePanel><HomeText accessibilityLiveRegion="polite">{copy.unsupported}</HomeText></HomePanel>;
 return <HomePanel testID="practice-card" style={{padding:12}}>
  {!completionOnly&&model.status!=='confirmed'&&<><HomeText accessibilityRole="header" style={{fontSize:14,lineHeight:21,fontWeight:'600'}}>{model.window.windowId==='morning'?copy.titleMorning:copy.titleEvening}</HomeText>
  <HomeText style={{fontSize:12,lineHeight:18,color:c.muted}}>{model.window.windowId==='morning'?copy.whyMorning:copy.whyEvening}</HomeText></>}
  {model.testTime&&<HomeText accessibilityLiveRegion="polite">{copy.testBanner}</HomeText>}
  {model.draft&&<HomeText style={{fontSize:12,lineHeight:18,color:c.muted}}>{copy.draft}</HomeText>}
  {model.status==='confirmed'&&!(error&&confirm)?<><HomeText>{copy.done}</HomeText><HomeText>{syncStatus==='idle'?copy.localSaved:copy.waiting}</HomeText><PracticeAction label={copy.undo} disabled={model.testTime} onPress={()=>void save('undo')}/></>:confirm?<View>
   <HomeText>{copy.confirmHelp}</HomeText>
   {!!model.linkedIntentionId&&<><PracticeAction label={copy.doneOnly} selected={!link} onPress={()=>setLink(false)}/><PracticeAction label={copy.doneAndLink} selected={link} onPress={()=>setLink(true)}/><HomeText>{copy.linkDisclosure}</HomeText><PracticeAction label={copy.affect} expanded={affect} onPress={()=>setAffect(v=>!v)}/>{affect&&<HomeText>{copy.linkDetail}</HomeText>}</>}
   <PracticeAction label={copy.confirm} disabled={model.testTime} onPress={()=>void save('confirm')}/><PracticeAction label={copy.cancel} onPress={()=>{setConfirm(false);setLink(false);}}/>
  </View>:<View style={{gap:4}}>
   {!completionOnly&&<PracticeAction label={model.hasProgress?copy.continue:copy.start} disabled={model.testTime} onPress={()=>{const ref=controller.start();if(ref)onStart(ref);}}/>}
   <PracticeAction label={copy.markDone} disabled={model.testTime} onPress={()=>{setLink(false);setAffect(false);setConfirm(true);}}/>
  </View>}
  {!completionOnly&&<>{model.status!=='confirmed'&&<PracticeAction label={copy.more} onPress={()=>setOptions(v=>!v)}/>}{model.status!=='confirmed'&&options&&<View><PracticeAction label={copy.notToday} disabled={model.testTime} onPress={()=>void save('dismiss')}/><PracticeAction label={copy.why} onPress={()=>setDetail(v=>v==='why'?undefined:'why')}/><PracticeAction label={copy.source} onPress={()=>setDetail(v=>v==='source'?undefined:'source')}/></View>}
  {detail==='source'&&model.sourceReferences.map(source=><HomeText key={source}>{source}</HomeText>)}
  {detail&&<HomeText>{detail==='source'?copy.sourceDetail:model.window.timingBasis==='maghrib-proxy'?copy.proxyDetail:copy.whyDetail}</HomeText>}
  {!!model.quran&&!!onResumeQuran&&<View style={{marginTop:8,borderTopWidth:0.5,borderColor:c.border,paddingTop:8}}><HomeText accessibilityRole="header">{copy.yours}</HomeText><PracticeAction label={copy.resumeQuran} disabled={model.testTime} onPress={onResumeQuran}/></View>}</>}
  {undoNote&&<HomeText accessibilityLiveRegion="polite">{copy.undoLinkUncertain}</HomeText>}
  {error&&<HomeText accessibilityLiveRegion="polite">{copy.saveError}</HomeText>}
 </HomePanel>;
}
