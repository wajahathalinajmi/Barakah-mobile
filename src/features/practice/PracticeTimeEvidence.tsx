import React,{useState,useSyncExternalStore} from 'react';
import {ScrollView,TextInput,View} from 'react-native';
import {useApp} from '../../state/AppProvider';
import {resolveJourneyFlag} from '../../config/featureFlags';
import {readJourney} from '../journey/preferences';
import {HomePanel,HomeText,useHomeColors} from '../home/ApprovedHomeUI';
import {PracticeAction} from './PracticeCard';
import {practiceCopy as copy} from './practiceCopy';
import {practiceTestAllowed,setPracticeTestTime,clearPracticeTestTime,readPracticeTestTime,subscribePracticeTestTime,practiceTestVersion} from './testTime';
import {evaluateWindows} from './windows';
export default function PracticeTimeEvidence(){
 const app=useApp(),now=Date.now(),read=readJourney(app.state.journey,now);
 const access=resolveJourneyFlag({session:app.session,ownerId:app.session?.user.id??null,ready:!app.loading,now,optedIn:read.preferences.enabled,supported:read.supported,developmentRuntime:typeof __DEV__!=='undefined'&&__DEV__});
 if(!practiceTestAllowed(access))return null;
 return <Evidence access={access} owner={app.session!.user.id}/>;
}
function Evidence({access,owner}:{access:ReturnType<typeof resolveJourneyFlag>;owner:string}){
 const c=useHomeColors(),[fields,setFields]=useState<Record<string,string>>({}),[error,setError]=useState(false);
 useSyncExternalStore(subscribePracticeTestTime,practiceTestVersion,practiceTestVersion);
 const current=readPracticeTestTime(owner,access),windows=current?evaluateWindows(current.schedule,current.nowInstant):[];
 const entries=[['now',copy.testNow],['date',copy.testDate],['zone',copy.testZone],['Fajr',copy.testFajr],['Sunrise',copy.testSunrise],['Dhuhr',copy.testDhuhr],['Asr',copy.testAsr],['Sunset',copy.testSunset],['Maghrib',copy.testMaghrib],['Isha',copy.testIsha]];
 return <ScrollView contentContainerStyle={{padding:18}}><HomePanel><HomeText accessibilityRole="header">{copy.testTitle}</HomeText><HomeText>{copy.testLabel}</HomeText><HomeText>{copy.testReadOnly}</HomeText>
 {entries.map(([key,label])=><View key={key}><HomeText>{label}</HomeText><TextInput accessibilityLabel={label} autoCapitalize="none" value={fields[key]??''} onChangeText={v=>setFields(s=>({...s,[key]:v}))} style={{minHeight:44,minWidth:44,color:c.text,borderWidth:1,borderColor:c.border,padding:8}}/></View>)}
 <PracticeAction label={copy.testApply} onPress={()=>{const valid=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(fields.now??'');setError(!valid||!setPracticeTestTime({owner,nowInstant:Date.parse(fields.now),schedule:{requestedDate:fields.date,timezone:fields.zone,timings:Object.fromEntries(['Fajr','Sunrise','Dhuhr','Asr','Sunset','Maghrib','Isha'].map(k=>[k,fields[k]]))}},access));}}/>
 <PracticeAction label={copy.testClear} onPress={()=>{clearPracticeTestTime();setError(false);}}/>
 {error&&<HomeText accessibilityLiveRegion="polite">{copy.testInvalid}</HomeText>}<HomeText accessibilityRole="header">{copy.testResult}</HomeText>
 {!windows.length?<HomeText>{copy.testNone}</HomeText>:windows.map(w=><HomeText key={w.windowId}>{w.windowId==='morning'?copy.testMorning:copy.testEvening}: {w.status==='active'?copy.testActive:w.status==='upcoming'?copy.testUpcoming:copy.testEnded}</HomeText>)}
 </HomePanel></ScrollView>;
}
