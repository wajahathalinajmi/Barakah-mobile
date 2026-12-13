import React from 'react';
import {AppState} from 'react-native';
import {mount,act} from './mounted';
import {defaultTrackerState} from '../src/types/tracker';
import {setWindowEnabled} from '../src/features/practice/preferences';
import {registerPracticeEntry} from '../src/features/practice/practiceNavigation';
import {evaluateWindows} from '../src/features/practice/windows';
import {PracticeLearnEntry} from '../src/features/practice/PracticeLearnEntry';
const mockCollectionRenders:any[]=[];
const mockState=setWindowEnabled(defaultTrackerState(),'evening',true);
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:'test-owner'}},loading:false,commitState:jest.fn(),syncStatus:'idle'})}));
jest.mock('../src/config/featureFlags',()=>({resolveJourneyFlag:()=>({eligible:true,spiritualJourneyEnabled:true})}));
jest.mock('../src/features/practice/environment',()=>({practiceIdentity:()=> 'com.barakah.spiritualtracker.cloudqa'}));
jest.mock('expo-router',()=>({useFocusEffect:(cb:()=>void)=>require('react').useEffect(cb,[cb])}));
jest.mock('../src/features/learn/DhikrSection',()=>({DhikrSection:(props:any)=>{mockCollectionRenders.push(props);return require('react').createElement('Collection',props);}}));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
test('native-style decoded query reaches guarded evening rendering, never ordinary morning fallback',async()=>{
 Object.defineProperty(AppState,'currentState',{configurable:true,value:'active'});jest.useFakeTimers();const now=Date.parse('2026-11-09T17:00:00+08:00');jest.setSystemTime(now);
 const schedule={requestedDate:'2026-11-09',timezone:'Australia/Perth',timings:{Fajr:'03:42',Sunrise:'05:13',Dhuhr:'12:00',Asr:'15:40',Sunset:'18:48',Maghrib:'18:48',Isha:'20:14'}};
 const window=evaluateWindows(schedule,now).find(w=>w.windowId==='evening')!;const ref=registerPracticeEntry({owner:'test-owner',window,schedule});
 const root=await mount(<PracticeLearnEntry reference={decodeURIComponent(ref)} onNavigate={()=>{}}/>);
 try{const collection=root.container.queryAll(n=>n.props.practiceContext,{matchDeepestOnly:true})[0];expect(collection.props.practiceContext.mode).toBe('evening');expect(collection.props.initialMode).toBe('evening');expect(mockCollectionRenders.every(p=>p.practiceContext?.mode==='evening')).toBe(true);}finally{await act(async()=>root.unmount());jest.useRealTimers();}
});
