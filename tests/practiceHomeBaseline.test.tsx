import React from 'react';
import { mount,act } from './mounted';
import { defaultTrackerState } from '../src/types/tracker';
import Home from '../src/features/home/HomeScreen';
import Baseline from './fixtures/phase4HomeBaseline';
const mockState=defaultTrackerState();let mockFlag=false,mockShow=false,mockRecommendation=true;
const mockPractice=jest.fn(),mockPush=jest.fn();
jest.mock('../src/features/practice/PracticeHomeBridge',()=>({PracticeHomeBridge:(p:any)=>{mockPractice(p);require('react').useEffect(()=>{p.onVisibility(mockShow);return()=>p.onVisibility(false);},[p.onVisibility,mockShow]);return require('react').createElement('PracticeSlot');}}));
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('expo-font',()=>({useFonts:()=>[true,null]}));
jest.mock('expo-router',()=>({useRouter:()=>({push:mockPush}),useScrollToTop:jest.fn()}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaView:'SafeAreaView'}));
jest.mock('../src/components/ScrollTools',()=>({BackToTop:()=>null,usePageScroll:()=>({onScroll:()=>{},showTop:false,top:()=>{}})}));
jest.mock('../src/features/home/useHomeDay',()=>({useHomeDay:()=>({today:'2026-11-09',selectedDate:'2026-11-09',setSelectedDate:()=>{}})}));
jest.mock('../src/features/home/DailyTasbeeh',()=>({__esModule:true,default:()=>null}));
jest.mock('../src/features/home/HomePrayerSection',()=>({__esModule:true,default:'HomePrayerSection'}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:'A',email:'synthetic@example.invalid',user_metadata:{}}},updateState:jest.fn(),commitState:jest.fn(),syncStatus:'idle',loading:false})}));
jest.mock('../src/config/featureFlags',()=>({resolveJourneyFlag:()=>({eligible:mockFlag,spiritualJourneyEnabled:mockFlag})}));
jest.mock('../src/features/journey/useSpiritualJourney',()=>({useSpiritualJourney:()=>mockRecommendation?({dhikr:{id:'synthetic-rec',slot:'dhikr',destination:{kind:'adhkar',mode:'morning'}}}):({})}));
beforeEach(()=>{mockFlag=false;mockShow=false;mockRecommendation=true;mockPractice.mockClear();mockPush.mockClear();});afterEach(()=>jest.restoreAllMocks());
test.each([['light',true],['dark',true],['light',false],['dark',false]] as const)('flag-off Home matches base in %s; existing adhkar recommendation %s',async(theme,recommendation)=>{mockRecommendation=recommendation;
 jest.spyOn(Date,'now').mockReturnValue(Date.parse('2026-11-09T06:00:00+05:30'));mockState.appearance=theme;
 const before=await mount(<Baseline/>),after=await mount(<Home/>);
 try{expect(JSON.stringify(after.container.toJSON())).toEqual(JSON.stringify(before.container.toJSON()));const text=JSON.stringify(after.container.toJSON());
 const sections=['HomePrayerSection','Today’s intentions','Continue reading',recommendation?'Morning adhkar':'Continue your dhikr','Hadith of the day','A gentle note for today'];let last=-1;for(const section of sections){const at=text.indexOf(section);expect(at).toBeGreaterThan(last);last=at;}expect(mockPractice).not.toHaveBeenCalled();
 }finally{await act(async()=>{before.unmount();after.unmount();});}
});

test('presenter suppresses old adhkar only while practice is visible and restores it when hidden/off',async()=>{
 mockFlag=true;mockShow=true;const root=await mount(<Home/>);
 try{let text=JSON.stringify(root.container.toJSON());expect(text).toContain('Continue your dhikr');expect(text).not.toContain('Morning adhkar');expect(text.indexOf('PracticeSlot')).toBeGreaterThan(text.indexOf('HomePrayerSection'));expect(text.indexOf('PracticeSlot')).toBeLessThan(text.indexOf('Today’s intentions'));
 mockShow=false;await act(async()=>root.render(<Home/>));text=JSON.stringify(root.container.toJSON());expect(text).toContain('Morning adhkar');mockFlag=false;await act(async()=>root.render(<Home/>));expect(JSON.stringify(root.container.toJSON())).not.toContain('PracticeSlot');
 }finally{await act(async()=>root.unmount());}
});

test('practice Quran row delegates to the identical existing Home resume handler',async()=>{
 mockFlag=true;mockShow=true;const root=await mount(<Home/>);try{
 const props=mockPractice.mock.calls[mockPractice.mock.calls.length-1][0];await act(async()=>props.onResumeQuran());const quranButton=root.container.queryAll(n=>n.props.accessibilityLabel==='Read'&&typeof n.props.onPress==='function',{matchDeepestOnly:true})[0];await act(async()=>quranButton.props.onPress());expect(mockPush.mock.calls.slice(-2).map(call=>call[0].pathname)).toEqual(['/quran','/quran']);
 }finally{await act(async()=>root.unmount());}
});
