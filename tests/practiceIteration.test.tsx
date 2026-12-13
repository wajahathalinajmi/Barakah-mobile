import React from 'react';
import {AppState} from 'react-native';
import {mount,act} from './mounted';
import {defaultTrackerState} from '../src/types/tracker';
import {setWindowEnabled} from '../src/features/practice/preferences';
import {PracticeHomeBridge} from '../src/features/practice/PracticeHomeBridge';
import {PracticeSettings} from '../src/features/practice/PracticeSettings';
import {PracticeCard,type PracticeController} from '../src/features/practice/PracticeCard';
import PracticeTimeEvidence from '../src/features/practice/PracticeTimeEvidence';
import {practiceCopy as copy} from '../src/features/practice/practiceCopy';
import {setPracticeTestTime,readPracticeTestTime,clearPracticeTestTime} from '../src/features/practice/testTime';
import {usePracticeCard} from '../src/features/practice/usePracticeCard';
import {practiceManifest} from '../src/features/practice/manifest';
import {coreWindowDefinitions} from '../src/features/practice/windowDefinitions';
let mockIdentity='com.barakah.spiritualtracker.staging',mockAccess={eligible:true,spiritualJourneyEnabled:true};
let mockState=setWindowEnabled(defaultTrackerState(),'morning',true);
const mockCommit=jest.fn(async()=>{});
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:'synthetic-owner'}},loading:false,commitState:mockCommit})}));
jest.mock('../src/features/practice/environment',()=>({practiceIdentity:()=>mockIdentity}));
jest.mock('../src/config/featureFlags',()=>({resolveJourneyFlag:()=>mockAccess}));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('expo-router',()=>({useRouter:()=>({push:jest.fn()}),useFocusEffect:(cb:()=>void)=>require('react').useEffect(cb,[cb])}));
const schedule={requestedDate:'2026-11-09',timezone:'Asia/Kolkata',timings:{Fajr:'05:00',Sunrise:'07:00',Dhuhr:'12:00',Asr:'15:00',Sunset:'18:00',Maghrib:'18:00',Isha:'20:00'}};
const morning=Date.parse('2026-11-09T06:00:00+05:30');
beforeEach(()=>{Object.defineProperty(AppState,'currentState',{configurable:true,value:'active'});mockIdentity='com.barakah.spiritualtracker.staging';mockAccess={eligible:true,spiritualJourneyEnabled:true};mockState=setWindowEnabled(defaultTrackerState(),'morning',true);mockCommit.mockClear();clearPracticeTestTime();jest.useFakeTimers();jest.setSystemTime(morning);});
afterEach(()=>{clearPracticeTestTime();jest.useRealTimers();});
test('production actual draft reviews deny all flag/preference/claimed identity/route combinations',async()=>{
 expect(practiceManifest.review).toBe('draft');expect(practiceManifest.items.every(i=>i.review==='draft')).toBe(true);expect(practiceManifest.collections.every(i=>i.review==='draft')).toBe(true);expect(coreWindowDefinitions.every(i=>i.review==='draft')).toBe(true);mockIdentity='com.barakah.spiritualtracker';
 for(const eligible of [false,true])for(const flag of [false,true])for(const enabled of [false,true])for(const routeReference of [undefined,'practice-v1|morning|forged',['bad']])for(const claimedIdentity of ['com.barakah.spiritualtracker.staging','com.barakah.spiritualtracker','unknown']){
 mockAccess={eligible,spiritualJourneyEnabled:flag};mockState=setWindowEnabled(defaultTrackerState(),'morning',enabled);
 const input={state:mockState,owner:'synthetic-owner',ready:true,access:mockAccess,schedule,routeReference,identity:claimedIdentity,commitState:mockCommit};
 const root=await mount(<><PracticeHomeBridge input={input} syncStatus="idle" onVisibility={()=>{}} onResumeQuran={()=>{}}/><PracticeSettings access={mockAccess}/><PracticeTimeEvidence/></>);
 try{const json=JSON.stringify(root.container.toJSON());expect(json).not.toContain('practice-card');expect(json).not.toContain(copy.settings);expect(json).not.toContain(copy.testLabel);}finally{await act(async()=>root.unmount());}
 }expect(mockCommit).not.toHaveBeenCalled();
});
test('time override rejects production/flag-off, is owner-bound and copies schedules defensively',()=>{
 const fixture={owner:'synthetic-owner',nowInstant:morning,schedule:JSON.parse(JSON.stringify(schedule))};mockIdentity='com.barakah.spiritualtracker';expect(setPracticeTestTime(fixture,mockAccess)).toBe(false);mockIdentity='com.barakah.spiritualtracker.staging';expect(setPracticeTestTime(fixture,{eligible:true,spiritualJourneyEnabled:false})).toBe(false);expect(setPracticeTestTime(fixture,mockAccess)).toBe(true);fixture.schedule.timings.Fajr='04:00';expect(readPracticeTestTime('synthetic-owner',mockAccess)!.schedule.timings.Fajr).toBe('05:00');const read=readPracticeTestTime('synthetic-owner',mockAccess)!;(read.schedule.timings as Record<string,string>).Fajr='03:00';expect(readPracticeTestTime('synthetic-owner',mockAccess)!.schedule.timings.Fajr).toBe('05:00');expect(readPracticeTestTime('other',mockAccess)).toBeUndefined();mockIdentity='com.barakah.spiritualtracker';expect(readPracticeTestTime('synthetic-owner',mockAccess)).toBeUndefined();expect(mockCommit).not.toHaveBeenCalled();
});
test('synthetic time changes practice evaluation only and forbids every persistence path',async()=>{
 const realSchedule=JSON.parse(JSON.stringify(schedule));let controller:ReturnType<typeof usePracticeCard>;
 function Probe(){controller=usePracticeCard({state:mockState,owner:'synthetic-owner',ready:true,access:mockAccess,schedule:realSchedule,commitState:mockCommit});return <PracticeCard controller={controller} syncStatus="idle" onStart={()=>{}}/>;}
 jest.setSystemTime(Date.parse('2026-11-09T12:00:00+05:30'));const before=JSON.stringify(mockState);const root=await mount(<Probe/>);
 try{expect(JSON.stringify(root.container.toJSON())).not.toContain('practice-card');await act(async()=>{expect(setPracticeTestTime({owner:'synthetic-owner',nowInstant:morning,schedule},mockAccess)).toBe(true);});expect(JSON.stringify(root.container.toJSON())).toContain(copy.testLabel);expect(JSON.stringify(realSchedule)).toBe(JSON.stringify(schedule));expect(JSON.stringify(mockState)).toBe(before);
 for(const command of [()=>controller!.confirm(),()=>controller!.undo(),()=>controller!.dismiss()])await expect(command()).rejects.toThrow();expect(controller!.start()).toBeUndefined();expect(mockCommit).not.toHaveBeenCalled();await act(async()=>clearPracticeTestTime());expect(JSON.stringify(root.container.toJSON())).not.toContain('practice-card');
 }finally{await act(async()=>root.unmount());}
});
test('linked confirm keeps consent visible with explanation collapsed until explicitly opened',async()=>{
 const controller={model:{unsupported:false,status:'not-started',testTime:false,window:{windowId:'morning',localDate:'2026-11-09'},linkedIntentionId:'h',draft:true,sourceReferences:[]},confirm:jest.fn(),undo:jest.fn(),dismiss:jest.fn(),start:jest.fn()} as unknown as PracticeController;
 const root=await mount(<PracticeCard controller={controller} syncStatus="idle" onStart={()=>{}}/>);
 const press=async(label:string)=>{const button=root.container.queryAll(n=>n.props.accessibilityLabel===label&&!!n.props.onPress,{matchDeepestOnly:true})[0];await act(async()=>button.props.onPress());};
 try{await press(copy.markDone);expect(JSON.stringify(root.container.toJSON())).toContain(copy.linkDisclosure);expect(JSON.stringify(root.container.toJSON())).not.toContain(copy.linkDetail);await press(copy.affect);expect(JSON.stringify(root.container.toJSON())).toContain(copy.linkDetail);await press(copy.affect);expect(JSON.stringify(root.container.toJSON())).not.toContain(copy.linkDetail);expect(JSON.stringify(root.container.toJSON())).toContain(copy.linkDisclosure);}finally{await act(async()=>root.unmount());}
});
test('evidence inputs preview evaluateWindows and do not call tracker commit',async()=>{
 const root=await mount(<PracticeTimeEvidence/>);try{const values:[[string,string],...Array<[string,string]>]=[[copy.testNow,'2026-11-09T06:00:00+05:30'],[copy.testDate,'2026-11-09'],[copy.testZone,'Asia/Kolkata'],...(['Fajr','Sunrise','Dhuhr','Asr','Sunset','Maghrib','Isha'] as const).map(k=>[k,schedule.timings[k]] as [string,string])];
 for(const [label,value] of values){const field=root.container.queryAll(n=>n.props.accessibilityLabel===label&&!!n.props.onChangeText,{matchDeepestOnly:true})[0];await act(async()=>field.props.onChangeText(value));}const apply=root.container.queryAll(n=>n.props.accessibilityLabel===copy.testApply&&!!n.props.onPress,{matchDeepestOnly:true})[0];await act(async()=>apply.props.onPress());expect(JSON.stringify(root.container.toJSON())).toContain(copy.testActive);expect(mockCommit).not.toHaveBeenCalled();
 }finally{await act(async()=>root.unmount());}
});
