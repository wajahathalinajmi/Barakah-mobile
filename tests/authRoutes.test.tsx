import React from 'react';
import { mount, act } from './mounted';
import { AppShell } from '../app/_layout';
import AuthLayout from '../app/(auth)/_layout';
let mockSession: unknown = null;
jest.mock('../src/state/AppProvider',()=>({AppProvider:({children}:any)=>children,useApp:()=>({session:mockSession})}));
jest.mock('../src/components/ui',()=>({useColors:()=>({dark:false,background:'#FAF8F2'})}));
jest.mock('react-native-gesture-handler',()=>({}));
jest.mock('expo-status-bar',()=>({StatusBar:()=>null}));
jest.mock('react-native-safe-area-context',()=>({SafeAreaProvider:({children}:any)=>children}));
jest.mock('expo-router',()=>{
 const React=require('react');
 const Stack=({children}:any)=>React.createElement('Stack',null,children);
 Stack.Screen=({name}:any)=>React.createElement('Route',{name});
 Stack.Protected=({guard,redirectTo,children}:any)=>React.createElement('Guard',{guard,redirectTo},guard?children:null);
 return {Stack};
});
it('signed-out root excludes tabs and habits but retains recovery',async()=>{
 mockSession=null;const root=await mount(<AppShell/>);
 const routes=root.container.queryAll(n=>n.type==='Route').map(n=>n.props.name);
 expect(routes).toEqual(['index','(auth)','reset-password']);await act(async()=>root.unmount());
});
it('sign-out removes protected routes from the mounted tree; next owner can sign in',async()=>{
 mockSession={user:{id:'A'}};const root=await mount(<AppShell/>);
 const routes=()=>root.container.queryAll(n=>n.type==='Route').map(n=>n.props.name);
 expect(routes()).toEqual(['index','(tabs)','habits','reset-password']);
 mockSession=null;await act(async()=>root.render(<AppShell/>));expect(routes()).not.toContain('(tabs)');expect(routes()).toContain('(auth)');
 mockSession={user:{id:'B'}};await act(async()=>root.render(<AppShell/>));expect(routes()).toContain('(tabs)');expect(routes()).not.toContain('(auth)');
 await act(async()=>root.unmount());
});

it('uses explicit auth destinations and a stable nested auth navigator',async()=>{
 mockSession=null;const root=await mount(<AppShell/>);
 const guards=root.container.queryAll(n=>n.type==='Guard');
 expect(guards.map(n=>n.props.redirectTo)).toEqual(['/(tabs)','/(auth)/sign-in']);
 await act(async()=>root.render(<AuthLayout/>));
 expect(root.container.queryAll(n=>n.type==='Stack')).toHaveLength(1);
 await act(async()=>root.unmount());
});
