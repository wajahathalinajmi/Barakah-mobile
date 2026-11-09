import React,{useState} from 'react';
import { AccessibilityInfo,AppState,StyleSheet } from 'react-native';
import {mount,act} from './mounted';
import type {Root} from 'test-renderer';
import {defaultTrackerState} from '../src/types/tracker';
import {setWindowEnabled,setLinkedIntention,setQuranResumeInCard} from '../src/features/practice/preferences';
import {usePracticeCard,selectPractice,type PracticeInputs} from '../src/features/practice/usePracticeCard';
import {PracticeCard} from '../src/features/practice/PracticeCard';
import {PracticeSettings} from '../src/features/practice/PracticeSettings';
import {practiceCopy as copy} from '../src/features/practice/practiceCopy';
import {lookupPracticeEntry,practiceDismissalId} from '../src/features/practice/practiceNavigation';
import {readJourney} from '../src/features/journey/preferences';
import {practiceManifest} from '../src/features/practice/manifest';
let mockIdentity='com.barakah.spiritualtracker.staging',mockOwner='A',mockFocused=true,mockNotify=()=>{};
let mockState=defaultTrackerState(),mockFail=false,mockHold:(()=>void)|undefined;
const mockCommit=jest.fn(async(fn:(s:typeof mockState)=>void)=>{if(mockFail)throw Error('synthetic');const next=JSON.parse(JSON.stringify(mockState));fn(next);if(mockHold)await new Promise<void>(resolve=>{mockHold=resolve;});mockState=next;mockNotify();});
jest.mock('../src/features/practice/environment',()=>({practiceIdentity:()=>mockIdentity}));
jest.mock('expo-constants',()=>({__esModule:true,default:{expoConfig:{get android(){return {package:mockIdentity};}}}}));
jest.mock('react-native/Libraries/Components/Switch/Switch',()=>({__esModule:true,default:'Switch'}));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('expo-router',()=>({useFocusEffect:(cb:()=>void)=>require('react').useEffect(()=>mockFocused?cb():undefined,[cb,mockFocused])}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:mockOwner}},loading:false,commitState:mockCommit})}));
const day='2026-11-09',schedule={requestedDate:day,timezone:'Asia/Kolkata',timings:{Fajr:'05:00 (IST)',Sunrise:'07:00 (IST)',Dhuhr:'12:00',Asr:'15:00',Sunset:'18:00',Maghrib:'18:00',Isha:'20:00'}};
let access={eligible:true,spiritualJourneyEnabled:true},root:Root|undefined,controller:ReturnType<typeof usePracticeCard>;
const start=jest.fn(),resume=jest.fn();
function inputs():PracticeInputs{return {state:mockState,owner:mockOwner,ready:true,access,schedule,commitState:mockCommit};}
function Probe({reference}:{reference?:unknown}){const [,render]=useState(0);mockNotify=()=>render(v=>v+1);controller=usePracticeCard({...inputs(),routeReference:reference});return <PracticeCard key={mockOwner} controller={controller} syncStatus="idle" onStart={start} onResumeQuran={resume}/>;}
const json=()=>JSON.stringify(root!.container.toJSON());
const nodes=(label:string)=>root!.container.queryAll(n=>n.props.accessibilityLabel===label&&typeof n.props.onPress==='function',{matchDeepestOnly:true});
async function press(label:string){const node=nodes(label)[0];expect(node).toBeDefined();await act(async()=>node.props.onPress());}
async function render(){await act(async()=>root!.render(<Probe/>));}
beforeEach(()=>{Object.defineProperty(AppState,'currentState',{configurable:true,value:'active'});jest.useFakeTimers();jest.setSystemTime(Date.parse(day+'T06:00:00+05:30'));mockIdentity='com.barakah.spiritualtracker.staging';mockOwner='A';mockFocused=true;mockFail=false;mockHold=undefined;access={eligible:true,spiritualJourneyEnabled:true};mockState=setWindowEnabled({...defaultTrackerState(),habits:[{id:'h',name:'Synthetic intention',category:'Personal'}]},'morning',true);mockState.journey={version:1,preferences:{enabled:true}};start.mockClear();resume.mockClear();mockCommit.mockClear();jest.spyOn(AccessibilityInfo,'announceForAccessibility').mockImplementation(()=>{}).mockClear();});
afterEach(async()=>{await act(async()=>root?.unmount());root=undefined;mockNotify=()=>{};jest.useRealTimers();jest.restoreAllMocks();});
test.each(['off','production','unknown','disabled','upcoming','ended'] as const)('no card for %s',async kind=>{
 if(kind==='off')access.spiritualJourneyEnabled=false;if(kind==='production')mockIdentity='com.barakah.spiritualtracker';if(kind==='unknown')mockIdentity='unknown';if(kind==='disabled')mockState=defaultTrackerState();if(kind==='upcoming')jest.setSystemTime(Date.parse(day+'T04:59:59+05:30'));if(kind==='ended')jest.setSystemTime(Date.parse(day+'T07:00:00+05:30'));
 root=await mount(<Probe/>);expect(json()).not.toContain('practice-card');expect(mockCommit).not.toHaveBeenCalled();
});
test('one staging draft card; Start/Continue use the collection aliases without count display or confirmation',async()=>{
 root=await mount(<Probe/>);expect(root!.container.queryAll(n=>n.props.testID==='practice-card',{matchDeepestOnly:true})).toHaveLength(1);expect(json()).toContain(copy.draft);expect(nodes(copy.start)).toHaveLength(1);
 const shared=practiceManifest.items.find(i=>i.collections.length===2)!;mockState.adhkarCounts[day]={[shared.legacyAliases.morning!]:87};await render();expect(nodes(copy.continue)).toHaveLength(1);expect(json()).not.toContain('\"children\":[\"87\"]');expect(mockState.practice).not.toHaveProperty('windows');
 await press(copy.continue);const ref=start.mock.calls[0][0];expect(typeof ref).toBe('string');expect(ref.split('|')).not.toContain('A');expect(lookupPracticeEntry(ref,'A')?.window.windowId).toBe('morning');expect(lookupPracticeEntry(ref,'B')).toBeUndefined();expect(lookupPracticeEntry(ref+'x','A')).toBeUndefined();expect(lookupPracticeEntry(['bad'],'A')).toBeUndefined();
});
test('shared evening alias also drives Continue; unrelated and previous-day counts do not',()=>{
 jest.setSystemTime(Date.parse(day+'T16:00:00+05:30'));mockState=setWindowEnabled(mockState,'evening',true);const shared=practiceManifest.items.find(i=>i.collections.length===2)!;mockState.adhkarCounts[day]={[shared.legacyAliases.morning!]:3};expect(selectPractice(inputs(),Date.now())).toMatchObject({hasProgress:false});mockState.adhkarCounts[day][shared.legacyAliases.evening!]=1;expect(selectPractice(inputs(),Date.now())).toMatchObject({hasProgress:true});
});
test('confirm/cancel unlinked path and synchronous double tap guard',async()=>{
 root=await mount(<Probe/>);await press(copy.markDone);expect(json()).toContain(copy.confirmHelp);await press(copy.cancel);expect(mockState.practice).not.toHaveProperty('windows');await press(copy.markDone);
 const confirm=nodes(copy.confirm)[0];await act(async()=>{confirm.props.onPress();confirm.props.onPress();});expect(mockCommit).toHaveBeenCalledTimes(1);expect(json()).toContain(copy.done);expect(json()).toContain(copy.localSaved);expect(mockState.logs).toEqual({});await press(copy.undo);expect(mockState.practice).not.toHaveProperty('windows');
});
test('linked Done only is default; explicit link updates once; Undo leaves log and explains',async()=>{
 mockState=setLinkedIntention(mockState,'morning','h');root=await mount(<Probe/>);await press(copy.markDone);expect(json()).toContain(copy.linkDisclosure);await press(copy.confirm);expect(mockState.logs).toEqual({});expect((mockState.practice as any).windows[day+'|morning'].link.wroteLog).toBe(false);
 await press(copy.undo);await press(copy.markDone);await press(copy.doneAndLink);await press(copy.confirm);expect(mockState.logs[day].h).toBe('done');expect((mockState.practice as any).windows[day+'|morning'].link.wroteLog).toBe(true);await press(copy.undo);expect(mockState.logs[day].h).toBe('done');expect(json()).toContain(copy.undoLinkUncertain);
});
test('already done log gives wroteLog false and no inferred confirmation',async()=>{
 mockState=setLinkedIntention(mockState,'morning','h');mockState.logs[day]={h:'done'};root=await mount(<Probe/>);expect(json()).not.toContain(copy.done);await press(copy.markDone);await press(copy.doneAndLink);await press(copy.confirm);expect((mockState.practice as any).windows[day+'|morning'].link.wroteLog).toBe(false);
});
test('save failure retains confirmation screen and state',async()=>{
 mockFail=true;const before=JSON.stringify(mockState);root=await mount(<Probe/>);await press(copy.markDone);await press(copy.confirm);expect(json()).toContain(copy.saveError);expect(nodes(copy.confirm)).toHaveLength(1);expect(JSON.stringify(mockState)).toBe(before);
});
test('Not today uses existing bounded dismissal, no confirmation',async()=>{
 root=await mount(<Probe/>);const model=controller.model!;if(model.unsupported)throw Error();const id=practiceDismissalId(model.window);expect(id.startsWith('journey-v1|practice|')).toBe(true);expect(id.length).toBeLessThan(1024);await press(copy.more);await press(copy.notToday);expect(readJourney(mockState.journey,Date.now()).dismissals[0].recommendationId).toBe(id);expect(json()).not.toContain('practice-card');expect(mockState.practice).not.toHaveProperty('windows');
});
test('Quran row defaults hidden and needs valid saved position; resume does not confirm',async()=>{
 root=await mount(<Probe/>);expect(json()).not.toContain(copy.yours);mockState=setQuranResumeInCard(mockState,true);await render();expect(json()).not.toContain(copy.yours);mockState.quran.progress={surahId:2,surahName:'Synthetic',ayah:4};await render();expect(json()).toContain(copy.yours);await press(copy.resumeQuran);expect(resume).toHaveBeenCalledTimes(1);expect(mockState.practice).not.toHaveProperty('windows');
});
test('unsupported version shows copy, never writes; account switch rejects stale command',async()=>{
 root=await mount(<Probe/>);const old=controller.confirm;mockOwner='B';mockState={...defaultTrackerState(),practice:{version:99,future:['keep']}};await render();expect(json()).toContain(copy.unsupported);await expect(old()).rejects.toThrow();expect(mockCommit).not.toHaveBeenCalled();expect(mockState.practice).toEqual({version:99,future:['keep']});
});
test('30-second foreground refresh hides at end; no confirmation, blur cancels timers',async()=>{
 const intervals=jest.spyOn(globalThis,'setInterval'),clears=jest.spyOn(globalThis,'clearInterval');root=await mount(<Probe/>);expect(intervals).toHaveBeenCalledWith(expect.any(Function),30000);await act(async()=>jest.setSystemTime(Date.parse(day+'T07:00:00+05:30')));await act(async()=>jest.advanceTimersByTime(30000));expect(json()).not.toContain('practice-card');expect(mockCommit).not.toHaveBeenCalled();mockFocused=false;await render();expect(clears).toHaveBeenCalled();
});
test('new actions have role label and minimum target sizes; no fixed card height or caps',async()=>{
 root=await mount(<Probe/>);for(const n of root!.container.queryAll(n=>n.props.accessibilityRole==='button'&&typeof n.props.onPress==='function',{matchDeepestOnly:true})){expect(n.props.accessibilityLabel).toBeTruthy();const style=StyleSheet.flatten(n.props.style);expect(style.minHeight).toBeGreaterThanOrEqual(44);expect(style.minWidth).toBeGreaterThanOrEqual(44);}expect(json()).not.toContain('maxFontSizeMultiplier');
});
test('settings toggle/link/reset via guarded setters; link consent before writing',async()=>{
 root=await mount(<PracticeSettings access={access}/>);const switchNode=root!.container.queryAll(n=>n.props.accessibilityLabel===copy.enabledMorning&&typeof n.props.onValueChange==='function',{matchDeepestOnly:true})[0];await act(async()=>switchNode.props.onValueChange(false));await press(copy.linkMorning);await press('Synthetic intention');expect(json()).toContain(copy.linkDisclosure);expect((mockState.practice as any).preferences?.morning?.linkedIntentionId).toBeUndefined();await press(copy.acceptLink);expect((mockState.practice as any).preferences.morning.linkedIntentionId).toBe('h');await press(copy.reset);expect(mockState.practice).toEqual({version:1});
});

test('registered navigation is revalidated against live owner/window and expiry',async()=>{
 root=await mount(<Probe/>);const ref=controller.start()!;expect(selectPractice({...inputs(),routeReference:ref},Date.now())).toMatchObject({unsupported:false,status:'not-started'});expect(selectPractice({...inputs(),owner:'B',routeReference:ref},Date.now())).toBeNull();expect(selectPractice({...inputs(),routeReference:ref+'x'},Date.now())).toBeNull();expect(selectPractice({...inputs(),routeReference:ref},Date.parse(day+'T07:00:00+05:30'))).toBeNull();
});
test('waiting sync copy and one-time announcements do not repeat on ticks',async()=>{
 root=await mount(<Probe/>);await press(copy.markDone);await press(copy.confirm);expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledTimes(1);await act(async()=>jest.advanceTimersByTime(30000));expect(AccessibilityInfo.announceForAccessibility).toHaveBeenCalledTimes(1);
 await act(async()=>root!.render(<PracticeCard controller={controller} syncStatus="saving" onStart={start}/>));expect(json()).toContain(copy.waiting);
});

test('background suspends selection and timer; foreground resumes without confirmation',async()=>{
 let listener:(state:any)=>void=()=>{};const remove=jest.fn();jest.spyOn(AppState,'addEventListener').mockImplementation((_event,cb)=>{listener=cb;return {remove};});const timers=jest.spyOn(globalThis,'setInterval'),clears=jest.spyOn(globalThis,'clearInterval');
 root=await mount(<Probe/>);const id=timers.mock.results.find((_,i)=>timers.mock.calls[i][1]===30000)!.value;await act(async()=>listener('background'));expect(json()).not.toContain('practice-card');expect(clears).toHaveBeenCalledWith(id);await act(async()=>listener('active'));expect(json()).toContain('practice-card');expect(mockCommit).not.toHaveBeenCalled();
});

test('Why now and source disclosure use app behavior and verbatim manifest references',async()=>{
 root=await mount(<Probe/>);await press(copy.more);await press(copy.why);expect(json()).toContain(copy.whyDetail);await press(copy.source);expect(json()).toContain(copy.sourceDetail);const model=controller.model!;if(model.unsupported)throw Error();for(const source of model.sourceReferences)expect(json()).toContain(JSON.stringify(source).slice(1,-1));expect(mockCommit).not.toHaveBeenCalled();
});
