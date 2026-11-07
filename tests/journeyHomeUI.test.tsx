import React from 'react';
import { Alert } from 'react-native';
import { mount,act } from './mounted';
import type { Root } from 'test-renderer';
import HomeScreen from '../src/features/home/HomeScreen';
import { fixture } from './journeyFixtures';
import { recommend } from '../src/features/journey/engine';
import { updateJourneyPreferences,readJourney } from '../src/features/journey/preferences';
import type { HomeJourney } from '../src/features/journey/homeIntegration';
const mockFixture=fixture('08:00'),mockState=mockFixture.state,mockPush=jest.fn();let mockOwner='owner',mockSlots:HomeJourney={};
const mockUpdate=jest.fn((change:(s:typeof mockState)=>void)=>change(mockState));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('expo-router',()=>({useRouter:()=>({push:(v:unknown)=>mockPush(v),navigate:jest.fn()}),router:{push:()=>{throw new Error("Unbound global router regression");}}}));
jest.mock('expo-font',()=>({useFonts:()=>[true,null]}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaView:'SafeAreaView'}));
jest.mock('../src/components/ScrollTools',()=>({usePageScroll:()=>({onScroll:jest.fn(),showTop:false,top:jest.fn()}),BackToTop:()=>null}));
jest.mock('../src/features/home/DailyTasbeeh',()=>({__esModule:true,default:'DailyTasbeeh'}));
jest.mock('../src/features/home/useHomeDay',()=>({useHomeDay:()=>({today:mockFixture.selectedDate,selectedDate:mockFixture.selectedDate,setSelectedDate:jest.fn()})}));
jest.mock('../src/features/journey/useSpiritualJourney',()=>({useSpiritualJourney:()=>mockSlots}));
jest.mock('../src/config/featureFlags',()=>({resolveJourneyFlag:()=>({eligible:true,spiritualJourneyEnabled:true})}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:mockOwner,user_metadata:{full_name:'Fixture'}}},loading:false,updateState:mockUpdate,syncStatus:'idle'})}));
jest.mock('../src/services/prayerTimes',()=>({fetchPrayerTimes:jest.fn(async()=>mockFixture.prayerSchedules![0].schedule)}));
let root:Root;
const nodes=()=>root.container.queryAll(()=>true),button=(label:string)=>nodes().find(n=>n.props.accessibilityLabel===label&&typeof n.props.onPress==='function')!;
beforeEach(async()=>{jest.useFakeTimers({doNotFake:["queueMicrotask","nextTick","setImmediate","performance"]});jest.setSystemTime(mockFixture.now);mockOwner='owner';mockPush.mockClear();mockUpdate.mockClear();mockState.journey=updateJourneyPreferences(undefined,mockFixture.preferences,mockFixture.now);const result=recommend(mockFixture);mockSlots={};for(const rec of result.recommendations)if(!mockSlots[rec.slot])mockSlots={...mockSlots,[rec.slot]:rec};root=await mount(<HomeScreen/>);});
afterEach(async()=>{await act(async()=>root?.unmount());jest.useRealTimers();jest.restoreAllMocks();});
test('existing dhikr card opens the exact morning collection',async()=>{await act(async()=>button('Open Morning adhkar').props.onPress());expect(mockPush).toHaveBeenCalledWith({pathname:'/learn',params:{section:'dhikr',mode:'morning',entry:String(mockFixture.now)}});});
test('Quran uses existing saved-position Resume and does not change progress',async()=>{const before=JSON.stringify(mockState.quran);await act(async()=>button('Continue saved Quran reading').props.onPress());expect(mockPush).toHaveBeenCalledWith({pathname:'/quran',params:{resume:String(mockFixture.now)}});expect(JSON.stringify(mockState.quran)).toBe(before);});
test('native suggestion menu persists only dismissal, retaining daily counts',async()=>{const alert=jest.spyOn(Alert,'alert').mockImplementation(()=>{}),history=JSON.stringify(mockState.tasbeehHistory);await act(async()=>button('Open Morning adhkar').props.onLongPress());const actions=alert.mock.calls[0][2]!;await act(async()=>actions.find(a=>a.text==='Dismiss for this period')!.onPress!());expect(readJourney(mockState.journey,mockFixture.now).dismissals).toHaveLength(1);expect(JSON.stringify(mockState.tasbeehHistory)).toBe(history);});
test('rollback restores baseline card hierarchy in light and dark',async()=>{mockSlots={};for(const theme of ['light','dark'] as const){mockState.appearance=theme;await act(async()=>root.render(<HomeScreen/>));expect(JSON.stringify(root.container.toJSON())).toContain('Continue your dhikr');expect(JSON.stringify(root.container.toJSON())).not.toContain('Your saved routine is ready.');expect(button('Resume dhikr counters')).toBeDefined();}});
test('captured previous-account action cannot navigate after account handoff',async()=>{const old=button('Open Morning adhkar').props.onPress;mockOwner='next';await act(async()=>root.render(<HomeScreen/>));await act(async()=>old());expect(mockPush).not.toHaveBeenCalled();});
test('counter recommendation focuses the exact existing dated counter',async()=>{const rec=recommend(mockFixture).recommendations.find(r=>r.activity==='dhikr')!;mockSlots={dhikr:rec};await act(async()=>root.render(<HomeScreen/>));await act(async()=>button('Resume dhikr counters').props.onPress({stopPropagation:jest.fn()}));expect(nodes().some(n=>n.type==='DailyTasbeeh'&&n.props.focusCounterId==='a'&&n.props.date===mockFixture.selectedDate)).toBe(true);});

test('accessibility dismiss action does not intercept normal activation',async()=>{const alert=jest.spyOn(Alert,'alert').mockImplementation(()=>{}),control=button('Continue saved Quran reading');await act(async()=>control.props.onAccessibilityAction({nativeEvent:{actionName:'activate'}}));expect(alert).not.toHaveBeenCalled();await act(async()=>control.props.onAccessibilityAction({nativeEvent:{actionName:'dismiss'}}));expect(alert).toHaveBeenCalledTimes(1);});


