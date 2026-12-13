import React from 'react';
import {AppState} from 'react-native';
import {mount,act} from './mounted';
import {defaultTrackerState} from '../src/types/tracker';
import {setWindowEnabled} from '../src/features/practice/preferences';
import {evaluateWindows} from '../src/features/practice/windows';
import {registerPracticeEntry} from '../src/features/practice/practiceNavigation';
import {PracticeLearnEntry} from '../src/features/practice/PracticeLearnEntry';
import {PracticeHomeBridge} from '../src/features/practice/PracticeHomeBridge';
import {practiceCopy as copy} from '../src/features/practice/practiceCopy';
let mockState=setWindowEnabled(defaultTrackerState(),'evening',true),mockOwner='synthetic-owner',mockEnabled=true;
const mockPush=jest.fn(),mockCommit=jest.fn(async(fn:(s:typeof mockState)=>void)=>fn(mockState));
jest.mock('expo-router',()=>({useRouter:()=>({push:mockPush}),useFocusEffect:(cb:()=>void)=>require('react').useEffect(cb,[cb])}));
jest.mock('../src/features/practice/environment',()=>({practiceIdentity:()=> 'com.barakah.spiritualtracker.staging'}));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:mockOwner}},loading:false,commitState:mockCommit,syncStatus:'idle'})}));
jest.mock('../src/config/featureFlags',()=>({resolveJourneyFlag:()=>({eligible:mockEnabled,spiritualJourneyEnabled:mockEnabled})}));
jest.mock('../src/features/learn/DhikrSection',()=>({DhikrSection:(props:any)=>require('react').createElement('Collection',props)}));
const schedule={requestedDate:'2026-11-09',timezone:'Asia/Kolkata',timings:{Fajr:'05:00',Sunrise:'07:00',Dhuhr:'12:00',Asr:'15:00',Sunset:'18:00',Maghrib:'18:00',Isha:'20:00'}};
beforeEach(()=>{Object.defineProperty(AppState,'currentState',{configurable:true,value:'active'});jest.useFakeTimers();jest.setSystemTime(Date.parse('2026-11-09T16:00:00+05:30'));mockState=setWindowEnabled(defaultTrackerState(),'evening',true);mockOwner='synthetic-owner';mockEnabled=true;mockPush.mockClear();mockCommit.mockClear();});
afterEach(()=>jest.useRealTimers());
test('Start pushes only validated opaque practice reference into existing Learn route',async()=>{
 const root=await mount(<PracticeHomeBridge input={{state:mockState,owner:mockOwner,ready:true,access:{eligible:true,spiritualJourneyEnabled:true},schedule,commitState:mockCommit}} syncStatus="idle" onVisibility={()=>{}} onResumeQuran={()=>{}}/>);
 try{const button=root.container.queryAll(n=>n.props.accessibilityLabel===copy.start&&!!n.props.onPress,{matchDeepestOnly:true})[0];await act(async()=>button.props.onPress());const route=mockPush.mock.calls[0][0];expect(route.pathname).toBe('/learn');expect(Object.keys(route.params).sort()).toEqual(['practice','section']);expect(route.params.section).toBe('dhikr');expect(route.params.practice).not.toContain(mockOwner);
 const learn=await mount(<PracticeLearnEntry reference={route.params.practice} onNavigate={()=>{}}/>);try{const nodes=learn.container.queryAll(n=>!!n.props.practiceContext,{matchDeepestOnly:true});expect(nodes[0].props.practiceContext).toEqual({localDate:'2026-11-09',mode:'evening'});expect(JSON.stringify(learn.container.toJSON())).toContain(copy.markDone);}finally{await act(async()=>learn.unmount());}
 }finally{await act(async()=>root.unmount());}
});
test.each(['forged','owner','expired','flag'] as const)('untrusted/stale context %s never enters practice collection',async kind=>{
 const window=evaluateWindows(schedule,Date.now()).find(w=>w.windowId==='evening')!;let ref=registerPracticeEntry({owner:mockOwner,window,schedule});if(kind==='forged')ref+='x';if(kind==='owner')mockOwner='other';if(kind==='expired')jest.setSystemTime(Date.parse('2026-11-09T18:00:00+05:30'));if(kind==='flag')mockEnabled=false;
 const root=await mount(<PracticeLearnEntry reference={ref} onNavigate={()=>{}}/>);try{expect(root.container.queryAll(n=>!!n.props.practiceContext)).toHaveLength(0);expect(JSON.stringify(root.container.toJSON())).not.toContain('practice-card');expect(mockCommit).not.toHaveBeenCalled();}finally{await act(async()=>root.unmount());}
});
