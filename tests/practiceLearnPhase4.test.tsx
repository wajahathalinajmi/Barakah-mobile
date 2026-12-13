import React from 'react';
import { mount,act } from './mounted';
import {defaultTrackerState} from '../src/types/tracker';
import {DhikrSection,AdhkarCard} from '../src/features/learn/DhikrSection';
import {DhikrSection as Baseline} from './fixtures/phase4DhikrBaseline';
import {PracticeLearnEntry} from '../src/features/practice/PracticeLearnEntry';
import {practiceCopy} from '../src/features/practice/practiceCopy';
let mockModel:any=null;
const mockState=defaultTrackerState();
const mockItem={order:1,content:'Synthetic source text',translation:'Synthetic meaning',count:3,type:0,source:'Synthetic source reference',fadl:'Synthetic virtue'};
jest.mock('react-native/Libraries/Components/Pressable/Pressable',()=>({__esModule:true,default:'Pressable'}));
jest.mock('../src/state/AppProvider',()=>({useApp:()=>({state:mockState,session:{user:{id:'A'}},loading:false,commitState:jest.fn(),updateState:jest.fn()})}));
jest.mock('../src/features/learn/library',()=>({routine:()=>[mockItem]}));
jest.mock('../src/features/learn/LearnAudio',()=>({useLearnAudio:()=>({stop:jest.fn()}),LearnAudio:()=>null}));
jest.mock('../src/features/learn/DhikrDayHistory',()=>({DhikrDayHistory:()=>null}));
jest.mock('../src/features/learn/PropheticSection',()=>({PropheticSection:()=>null}));
jest.mock('../src/features/practice/usePracticeCard',()=>({usePracticeCard:()=>({model:mockModel})}));
jest.mock('../src/config/featureFlags',()=>({resolveJourneyFlag:()=>({eligible:false,spiritualJourneyEnabled:false})}));
afterEach(()=>{mockModel=null;});
test.each(['morning','evening'] as const)('direct Learn %s render equals base tree',async mode=>{
 const a=await mount(<Baseline initialMode={mode} onNavigate={()=>{}}/>),b=await mount(<DhikrSection initialMode={mode} onNavigate={()=>{}}/>);
 try{expect(JSON.stringify(b.container.toJSON())).toEqual(JSON.stringify(a.container.toJSON()));expect(JSON.stringify(b.container.toJSON())).toContain('completed today');}finally{await act(async()=>{a.unmount();b.unmount();});}
});
test('practice-entry isolates tally, ring, percentage and virtue without changing source text',async()=>{
 const root=await mount(<DhikrSection initialMode="morning" onNavigate={()=>{}} practiceContext={{localDate:'2026-11-09',mode:'morning'}}/>);
 try{let text=JSON.stringify(root.container.toJSON());expect(text).not.toContain('completed today');expect(text).not.toContain('CounterRing');expect(text).toContain('Synthetic source text');expect(text).toContain('Synthetic meaning');
 const evidence=root.container.queryAll(n=>n.props.accessibilityLabel===practiceCopy.source&&typeof n.props.onPress==='function',{matchDeepestOnly:true})[0];expect(evidence).toBeDefined();await act(async()=>evidence.props.onPress());text=JSON.stringify(root.container.toJSON());expect(text).toContain('Synthetic source reference');expect(text).not.toContain('Synthetic virtue');expect(text).not.toContain('width":"0%');
 }finally{await act(async()=>root.unmount());}
});
test('invalid/unavailable context falls back to original direct collection, with no practice actions',async()=>{
 const root=await mount(<PracticeLearnEntry reference="forged" onNavigate={()=>{}}/>);try{const text=JSON.stringify(root.container.toJSON());expect(text).toContain('completed today');expect(text).not.toContain('practice-card');}finally{await act(async()=>root.unmount());}
});
