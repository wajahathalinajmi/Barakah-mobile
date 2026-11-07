import type { Recommendation } from '../journey/types';
import { currentSuggestion } from '../journey/homeIntegration';
import React, { useEffect, useState } from 'react';
import { AppState, View, useWindowDimensions } from 'react-native';
import { useRouter } from 'expo-router';
import type { PrayerTimes } from '@/services/prayerTimes';
import { countdown, nextPrayer, timetableNames } from './homePresentation';
import { HomeArrow, HomeBackdrop, HomeIcon, HomePanel, HomeText, useHomeColors } from './ApprovedHomeUI';
// Isolate second ticks from the rest of Home; stop work while backgrounded.
export default function HomePrayerSection({prayers,tomorrow,selectedDate,historical,hasLocation,error,onRetry,suggestion,onSuggestion}:{prayers:PrayerTimes|null;tomorrow:PrayerTimes|null;selectedDate:string;historical:boolean;hasLocation:boolean;error:string;onRetry:()=>void;suggestion?:Recommendation;onSuggestion?:()=>void}) {
  const router = useRouter();
 const c=useHomeColors(),{width}=useWindowDimensions(),[now,setNow]=useState(Date.now);
 useEffect(()=>{let timer:ReturnType<typeof setInterval>|undefined;const stop=()=>{if(timer)clearInterval(timer);};const start=()=>{stop();setNow(Date.now());timer=setInterval(()=>setNow(Date.now()),1000);};if(!historical&&prayers&&AppState.currentState==='active')start();const sub=AppState.addEventListener('change',value=>value==='active'&&!historical&&prayers?start():stop());return()=>{stop();sub.remove();};},[historical,prayers]);
 const next=nextPrayer(prayers,selectedDate,now,tomorrow);
 return <><HomePanel style={{padding:0}}><HomeBackdrop source={c.dark?require('../../../assets/home/artwork/prayer-dark.png'):require('../../../assets/home/artwork/prayer-light.png')} resizeMode="cover" style={{minHeight:Math.max(112,(Math.min(width,640)-30)*144/516),padding:14,flexDirection:'row',alignItems:'center',gap:12}}>
  <View style={{width:40,height:40,borderRadius:20,backgroundColor:c.elevated,alignItems:'center',justifyContent:'center'}}><HomeIcon name="moon" size={27}/></View>
  <View style={{flex:1}}><HomeText style={{fontSize:10,lineHeight:15}}>{historical?'Prayer timetable':next?.current?'Prayer time':next?.tomorrow?'Next prayer · tomorrow':suggestion&&currentSuggestion(suggestion,now)?'Next prayer · soon':'Next Prayer'}</HomeText>
   <HomeText style={{fontFamily:'HomeHeading',fontSize:17,lineHeight:23,fontWeight:'600'}}>{next?next.name:!hasLocation?'Set your location':error?'Times unavailable':prayers?'View timetable':'Loading times…'}</HomeText>
   {next&&<><HomeText style={{fontFamily:'HomeHeading',fontSize:17,lineHeight:23,fontWeight:'600'}}>{next.time}</HomeText><View style={{flexDirection:'row',gap:6,alignItems:'center'}}><HomeIcon name="clock" size={14}/><HomeText accessibilityLabel={next.current?`${next.name} time now`:undefined} style={{fontSize:11,lineHeight:19,color:c.muted,fontWeight:next.current?'700':'400',fontVariant:['tabular-nums']}}>{countdown(next.at,now)}</HomeText></View></>}
   {!next&&<HomeText style={{fontSize:10,lineHeight:15}}>{error?'Tap to retry':historical?'Selected day’s timetable':prayers?'No upcoming time available':'Choose city and calculation method in Profile.'}</HomeText>}
  </View><HomeArrow onLongPress={onSuggestion} label={error?'Retry prayer times':'Prayer time settings'} onPress={()=>error?onRetry():router.push('/profile')}/>
 </HomeBackdrop></HomePanel>
 <HomePanel accessibilityLabel={`Prayer timetable. ${prayers?.methodName||'Selected calculation'}. Times from AlAdhan.`} style={{padding:4,flexDirection:'row',gap:4}}>{timetableNames.map(p=><View key={p} style={{flex:1,minWidth:0,minHeight:54,paddingVertical:8,paddingHorizontal:1,alignItems:'center',justifyContent:'center',borderRadius:8,backgroundColor:next?.name===p?c.elevated:'transparent'}}><HomeText style={{fontSize:9,lineHeight:16}}>{p}</HomeText><HomeText style={{fontSize:12,lineHeight:20,fontWeight:'600',color:c.dark?c.accent:c.text,fontVariant:['tabular-nums']}}>{prayers?.timings[p]?.slice(0,5)||'—'}</HomeText></View>)}</HomePanel></>;
}

