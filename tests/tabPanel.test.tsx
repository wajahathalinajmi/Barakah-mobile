import React from 'react';
import { mount,act } from './mounted';
import { BottomPanel } from '../app/(tabs)/_layout';
let mockDark=false;
const mockDismiss=jest.fn();
jest.mock('react-native',()=>({Keyboard:{dismiss:()=>mockDismiss()},Pressable:'Pressable',View:'View',Text:'Text',Image:'Image'}));
jest.mock('expo-router',()=>({Tabs:Object.assign('Tabs',{Screen:'Screen'})}));
jest.mock('../src/components/ui',()=>({useColors:()=>({dark:mockDark,accent:'#274A3B',muted:'#687265',line:'#E3DDD1'})}));
const names=['index','quran','learn','rewards','profile'];
function props(index:number,prevent=false){return {state:{index,routes:names.map(name=>({key:name,name}))},descriptors:Object.fromEntries(names.map(name=>[name,{options:{title:name}}])),emitter:{emit:jest.fn(()=>({defaultPrevented:prevent}))},navigateToTab:jest.fn(),insets:{bottom:12,left:0,right:0,top:0}} as any;}
it('uses the same five image sources across every tab and preserves selected state in both themes',async()=>{
 for(const dark of [false,true]){mockDark=dark;const root=await mount(<BottomPanel {...props(0)}/>);const images=()=>root.container.queryAll(n=>n.type==='Image').map(n=>n.props.source);const baseline=images();expect(baseline).toHaveLength(5);
 for(let i=1;i<5;i++){await act(async()=>root.render(<BottomPanel {...props(i)}/>));expect(images()).toEqual(baseline);const tabs=root.container.queryAll(n=>n.type==='Pressable');expect(tabs).toHaveLength(5);expect(tabs[i].props.accessibilityState.selected).toBe(true);}
 await act(async()=>root.unmount());}
});
it('emits reselect without resetting the nested screen, dismisses keyboard, and respects prevented navigation',async()=>{
 const p=props(2);const root=await mount(<BottomPanel {...p}/>);let tabs=root.container.queryAll(n=>n.type==='Pressable');await act(async()=>tabs[2].props.onPress());expect(p.emitter.emit).toHaveBeenCalledWith({type:'tabPress',target:'learn',canPreventDefault:true});expect(p.navigateToTab).not.toHaveBeenCalled();expect(mockDismiss).toHaveBeenCalled();await act(async()=>tabs[3].props.onPress());expect(p.navigateToTab).toHaveBeenCalledWith('rewards');const blocked=props(0,true);await act(async()=>root.render(<BottomPanel {...blocked}/>));tabs=root.container.queryAll(n=>n.type==='Pressable');await act(async()=>tabs[1].props.onPress());expect(blocked.navigateToTab).not.toHaveBeenCalled();await act(async()=>root.unmount());
});
