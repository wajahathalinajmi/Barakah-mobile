import React from 'react';
import { View } from 'react-native';
import { mount,act } from './mounted';
import type { Root } from 'test-renderer';
import { useSpiritualJourney } from '../src/features/journey/useSpiritualJourney';
import { fixture } from './journeyFixtures';
import { updateJourneyPreferences } from '../src/features/journey/preferences';
const mockFixture=fixture('08:00'),mockState=mockFixture.state;let mockFocused=true,mockLoading=false,mockOwner='owner',mockPolicy='off';
const mockOutputs:{at:number;value:unknown}[]=[];let mockCached:typeof mockFixture.quranChapters|null=mockFixture.quranChapters;
let mockAppListener:(v:string)=>void=()=>{};
const mockRemove=jest.fn(),mockFetch=jest.fn(async(_signal?:AbortSignal)=>mockFixture.quranChapters);
jest.mock('react-native',()=>({View:'View',AppState:{currentState:'active',addEventListener:(_event:string,callback:(v:string)=>void)=>{mockAppListener=callback;return {remove:mockRemove};}}}));
jest.mock('expo-router',()=>({useFocusEffect:(callback:()=>void)=>{require('react').useEffect(()=>mockFocused?callback():undefined,[callback,mockFocused]);}}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:mockOwner},expires_at:mockFixture.now/1000+3600},loading:mockLoading})}));
jest.mock('../src/services/quranChapters',()=>({cachedQuranChapters:()=>mockCached,fetchQuranChapters:(signal:AbortSignal)=>mockFetch(signal)}));
jest.mock('../src/config/featureFlags',()=>{const real=jest.requireActual('../src/config/featureFlags');return {...real,resolveJourneyFlag:(input:any)=>real.resolveJourneyFlag(input,{policy:mockPolicy,developmentOverride:false})};});
function Probe({day=mockFixture.selectedDate}:{day?:string}){const value=useSpiritualJourney(day,mockFixture.prayerSchedules??[]);mockOutputs.push({at:Date.now(),value});return <View testID="journey" accessibilityValue={{text:JSON.stringify(value)}}/>;}
let root:Root;
const activeJourneyTimers=()=>{const add=jest.mocked(setInterval),clear=jest.mocked(clearInterval);return add.mock.calls.filter((call,index)=>call[1]===15000&&!clear.mock.calls.some(c=>c[0]===add.mock.results[index].value)).length;};
const value=()=>JSON.parse(root.container.queryAll(()=>true).find(n=>n.props.testID==='journey')!.props.accessibilityValue.text);
beforeEach(()=>{jest.useFakeTimers();jest.spyOn(globalThis,'setInterval');jest.spyOn(globalThis,'clearInterval');jest.setSystemTime(mockFixture.now);jest.spyOn(Intl.DateTimeFormat.prototype,'resolvedOptions').mockReturnValue({locale:'en',calendar:'gregory',numberingSystem:'latn',timeZone:mockFixture.timeZone});mockPolicy='off';mockOwner='owner';mockFocused=true;mockLoading=false;mockFetch.mockReset();mockFetch.mockResolvedValue(mockFixture.quranChapters);mockCached=mockFixture.quranChapters;mockOutputs.length=0;mockRemove.mockClear();mockState.journey=updateJourneyPreferences(undefined,mockFixture.preferences,mockFixture.now);});
afterEach(async()=>{await act(async()=>root?.unmount());jest.useRealTimers();jest.restoreAllMocks();});
test('disabled flag adds no journey timer or metadata request',async()=>{root=await mount(<Probe/>);expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);expect(mockFetch).not.toHaveBeenCalled();});
test('enabled focus runs real engine; disabling cleans work and returns baseline',async()=>{mockPolicy='eligible-users';root=await mount(<Probe/>);expect(value().dhikr.destination.mode).toBe('morning');expect(activeJourneyTimers()).toBe(1);mockPolicy='off';await act(async()=>root.render(<Probe/>));expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);});
test('background suspends and foreground refreshes context',async()=>{mockPolicy='eligible-users';root=await mount(<Probe/>);await act(async()=>mockAppListener('background'));expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);await act(async()=>mockAppListener('active'));expect(value().dhikr).toBeDefined();});
test('blur cancels timers; changed day cannot show old suggestion',async()=>{mockPolicy='eligible-users';root=await mount(<Probe/>);mockFocused=false;await act(async()=>root.render(<Probe/>));expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);mockFocused=true;await act(async()=>root.render(<Probe day="2026-10-24"/>));expect(value()).toEqual({});});
test('loading/account handoff cannot evaluate previous owner state',async()=>{mockPolicy='eligible-users';root=await mount(<Probe/>);mockLoading=true;mockOwner='next';await act(async()=>root.render(<Probe/>));expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);});

test('session expiry refresh returns baseline and cancels journey interval',async()=>{mockPolicy='eligible-users';root=await mount(<Probe/>);jest.setSystemTime(mockFixture.now+3600000);await act(async()=>jest.advanceTimersByTime(15000));expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);});


test('expired session never renders stale suggestions when refocusing after a long pause',async()=>{
 mockPolicy='eligible-users';root=await mount(<Probe/>);mockFocused=false;await act(async()=>root.render(<Probe/>));jest.setSystemTime(mockFixture.now+7200000);mockOutputs.length=0;mockFocused=true;await act(async()=>root.render(<Probe/>));expect(mockOutputs.every(row=>Object.keys(row.value as object).length===0)).toBe(true);
});
test('late chapter response after opt-out is aborted and cannot reactivate suggestions',async()=>{
 let finish!:(rows:typeof mockFixture.quranChapters)=>void;mockCached=null;mockFetch.mockImplementation(()=>new Promise(resolve=>{finish=resolve;}));mockPolicy='eligible-users';root=await mount(<Probe/>);const signal=mockFetch.mock.calls[0][0]!;mockState.journey=updateJourneyPreferences(mockState.journey,{enabled:false},Date.now());await act(async()=>root.render(<Probe/>));expect(signal.aborted).toBe(true);await act(async()=>finish(mockFixture.quranChapters));expect(value()).toEqual({});expect(activeJourneyTimers()).toBe(0);
});
test('cold metadata failure keeps adhkar available and Quran suggestion absent',async()=>{
 mockCached=null;mockFetch.mockRejectedValue(new Error('Offline fixture'));mockPolicy='eligible-users';root=await mount(<Probe/>);expect(value().quran).toBeUndefined();expect(value().dhikr.destination.mode).toBe('morning');
});
