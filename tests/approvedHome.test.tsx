import React from 'react';
import { mount, act } from './mounted';
import { Linking, StyleSheet } from 'react-native';
import { hadithForDay } from '../src/features/home/homeData';
import type { Root } from 'test-renderer';
import HomeScreen from '../src/features/home/HomeScreen';
import { defaultTrackerState } from '../src/types/tracker';
const mockState=defaultTrackerState(),mockPush=jest.fn(),mockUpdate=jest.fn((change:(s:typeof mockState)=>void)=>change(mockState));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('expo-router',()=>({useRouter:()=>({push:(v:unknown)=>mockPush(v),navigate:jest.fn()}),router:{push:()=>{throw new Error("Unbound global router regression");}},useFocusEffect:jest.fn()}));
jest.mock('expo-font',()=>({useFonts:()=>[true,null]}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaView:'SafeAreaView'}));
jest.mock('../src/components/ScrollTools',()=>({usePageScroll:()=>({onScroll:jest.fn(),showTop:false,top:jest.fn()}),BackToTop:()=>null}));
jest.mock('../src/features/home/DailyTasbeeh',()=>({__esModule:true,default:'DailyTasbeeh'}));
jest.mock('../src/features/home/useHomeDay',()=>({useHomeDay:()=>{const React=require('react');const [selectedDate,setSelectedDate]=React.useState('2026-10-24');return {today:'2026-10-24',selectedDate,setSelectedDate};}}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{user_metadata:{full_name:'Fixture User'}}},updateState:mockUpdate,syncStatus:'idle'})}));
jest.mock('../src/services/prayerTimes',()=>({fetchPrayerTimes:jest.fn(async(date:string)=>({date,timezone:'Asia/Kolkata',methodName:'Fixture method',timings:{Fajr:'05:22',Sunrise:'06:36',Dhuhr:'12:23',Asr:'15:43',Maghrib:'18:10',Isha:'19:19'}}))}));
let root:Root;
const nodes=()=>root.container.queryAll(()=>true);
const button=(label:string)=>nodes().find(n=>n.props.accessibilityLabel===label&&n.props.onPress)!;
beforeEach(async()=>{jest.clearAllMocks();Object.assign(mockState,defaultTrackerState());mockState.profile.location={city:'Mumbai',country:'India',method:3};mockState.habits=[{id:'kept-id',name:'Fixture intention',category:'Qur’an'}];mockState.quran.progress={surahId:2,surahName:'Al-Baqarah',ayah:127};mockState.tasbeeh=[{id:'counter',name:'Fixture dhikr',count:48}];mockState.tasbeehHistory=[{id:'counter',name:'Fixture dhikr',date:'2026-10-24',count:48}];root=await mount(<HomeScreen/>);},60000);
afterEach(async()=>{await act(async()=>root?.unmount());});
it('renders the approved hierarchy and six timetable entries in both themes',async()=>{
 for(const theme of ['light','dark'] as const){mockState.appearance=theme;await act(async()=>root.render(<HomeScreen/>));const text=JSON.stringify(root.container.toJSON());expect(text).toContain('As-salāmu ʿalaykum,');expect(text).toContain('Fixture User');expect(text).toContain('Today’s intentions');expect(text).toContain('Continue reading');expect(text).toContain('Continue your dhikr');expect(text).toContain('A gentle note for today');for(const name of ['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'])expect(text).toContain(name);expect(text).not.toContain('Your journey, one intention at a time.');expect(nodes().filter(n=>n.props.accessibilityLabel==='0 day recorded practice streak')).not.toHaveLength(0);}
});
it('preserves stable habit IDs, dated taps and opens existing counter controls',async()=>{
 const toggle=button('Fixture intention').props.onPress;await act(async()=>toggle());expect(mockState.logs['2026-10-24']['kept-id']).toBe('done');await act(async()=>toggle());expect(mockState.logs['2026-10-24']['kept-id']).toBe('');await act(async()=>toggle());expect(mockState.logs['2026-10-24']['kept-id']).toBe('done');
 await act(async()=>button('Fixture dhikr, 48 repetitions. Tap to count.').props.onPress());expect(mockState.tasbeehHistory[0].count).toBe(49);
 await act(async()=>button('Resume dhikr counters').props.onPress({stopPropagation:jest.fn()}));
 expect(nodes().some(n=>n.type==='DailyTasbeeh'&&n.props.date==='2026-10-24')).toBe(true);
 expect(mockState.habits[0].id).toBe('kept-id');
});
it('resumes Quran and opens Hadith/Notes through their existing tabs',async()=>{
 await act(async()=>nodes().find(n=>n.props.accessibilityLabel==='Resume'&&n.props.onPress)!.props.onPress());expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({pathname:'/quran'}));
 await act(async()=>button('View Hadith collections').props.onPress());expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({pathname:'/learn',params:expect.objectContaining({section:'hadith'})}));
 await act(async()=>button('View reflection notes').props.onPress());expect(mockPush).toHaveBeenCalledWith(expect.objectContaining({pathname:'/learn',params:expect.objectContaining({section:'notes'})}));
});

it('keeps day browsing without moving or resetting daily counters',async()=>{
 await act(async()=>button('Choose a day').props.onPress());await act(async()=>button('Previous day').props.onPress());
 expect(JSON.stringify(root.container.toJSON())).toContain('23 Oct 2026');
 await act(async()=>button('Close day selection').props.onPress());
 await act(async()=>button('Resume dhikr counters').props.onPress({stopPropagation:jest.fn()}));
 expect(nodes().some(n=>n.type==='DailyTasbeeh'&&n.props.date==='2026-10-23')).toBe(true);
 expect(mockState.tasbeehHistory[0].count).toBe(48);await act(async()=>button('Close dhikr counters').props.onPress());await act(async()=>button('Choose a day').props.onPress());await act(async()=>button('Return to Today').props.onPress());
 expect(mockState.tasbeehHistory[0].date).toBe('2026-10-24');
});

it('keeps reconstructed artwork decorative and continuation actions accessible',()=>{
 const decorations=nodes().filter(n=>n.props.pointerEvents==='none'&&n.props.accessible===false);
 expect(decorations.length).toBeGreaterThanOrEqual(6);
 expect(decorations.some(n=>n.props.style?.left===0&&n.props.style?.top===0&&n.props.style?.right===0&&n.props.style?.bottom===0&&Object.prototype.hasOwnProperty.call(n.props.style,'width')&&n.props.style.width===undefined&&Object.prototype.hasOwnProperty.call(n.props.style,'height')&&n.props.style.height===undefined)).toBe(true);
 for(const node of decorations)expect(node.props.onPress).toBeUndefined();
 for(const label of ['Resume','Resume dhikr counters','View reflection notes']){
  const action=button(label);expect(action).toBeDefined();expect(action.props.style.minHeight).toBeGreaterThanOrEqual(44);
 }
});

it('uses a text source link and removes the reflection arrow',async()=>{
 mockState.appearance='light';
 await act(async()=>root.render(<HomeScreen/>));
 const hadith=hadithForDay('2026-10-24'),open=jest.spyOn(Linking,'openURL').mockResolvedValue(undefined);
 const source=button(`Go to source: ${hadith.source}`);expect(source.props.accessibilityRole).toBe('link');expect(StyleSheet.flatten(source.props.style).color).toBe('#796641');expect(source.props.children).toBe('Go to source ↗');
 await act(async()=>source.props.onPress());expect(open).toHaveBeenCalledWith(hadith.url);open.mockRestore();
 expect(JSON.stringify(root.container.toJSON())).toContain('A gentle note for today');
 expect(nodes().some(n=>n.props.accessibilityLabel==='Open reflection notes')).toBe(false);
});



