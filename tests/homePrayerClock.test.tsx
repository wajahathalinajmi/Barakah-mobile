import React from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { mount, act } from './mounted';
import type { Root } from 'test-renderer';
import HomePrayerSection from '../src/features/home/HomePrayerSection';
import type { PrayerTimes } from '../src/services/prayerTimes';
jest.mock('expo-router',()=>({useRouter:()=>({push:jest.fn(),navigate:jest.fn()})}));
jest.mock('../src/features/home/ApprovedHomeUI',()=>({HomeArrow:'HomeArrow',HomeBackdrop:'HomeBackdrop',HomeIcon:'HomeIcon',HomePanel:'HomePanel',HomeText:'HomeText',useHomeColors:()=>({dark:false})}));
const schedule={date:'2026-10-24',timezone:'Asia/Kolkata',methodName:'Fixture',timings:{Fajr:'05:22',Sunrise:'06:36',Dhuhr:'12:23',Asr:'15:43',Maghrib:'18:10',Isha:'19:19'}} as PrayerTimes;
let root:Root|undefined;
beforeEach(()=>{jest.useFakeTimers();jest.setSystemTime(new Date('2026-10-24T12:39:59Z'));Object.defineProperty(AppState,'currentState',{value:'active',configurable:true,writable:true});});
afterEach(async()=>{await act(async()=>root?.unmount());root=undefined;jest.restoreAllMocks();jest.useRealTimers();});
it('updates each second, shows bold NOW for five minutes, advances and stops ticking in background',async()=>{
 const interval=jest.spyOn(globalThis,'setInterval'),clear=jest.spyOn(globalThis,'clearInterval');
 let change:(value:AppStateStatus)=>void=()=>{};const remove=jest.fn();jest.spyOn(AppState,'addEventListener').mockImplementation((_type,listener)=>{change=listener;return {remove};});
 root=await mount(<HomePrayerSection prayers={schedule} tomorrow={null} selectedDate="2026-10-24" historical={false} hasLocation error="" onRetry={()=>{}}/>);
 expect(JSON.stringify(root.container.toJSON())).toContain('in 0m 01s');
 await act(async()=>jest.advanceTimersByTime(1000));expect(JSON.stringify(root!.container.toJSON())).toContain('NOW');
 expect(root.container.queryAll(n=>n.props.accessibilityLabel==='Maghrib time now').some(n=>n.props.style.fontWeight==='700')).toBe(true);
 await act(async()=>jest.advanceTimersByTime(300000));expect(JSON.stringify(root!.container.toJSON())).toContain('in 1h 4m 00s');
 const id=interval.mock.results.find((_,i)=>interval.mock.calls[i][1]===1000)!.value;await act(async()=>change('background'));expect(clear).toHaveBeenCalledWith(id);
 await act(async()=>{jest.setSystemTime(new Date('2026-10-24T13:48:59Z'));change('active');});expect(JSON.stringify(root!.container.toJSON())).toContain('in 0m 01s');
});
it('does not run a clock for a historical day or missing prayer data',async()=>{
 const interval=jest.spyOn(globalThis,'setInterval');
 root=await mount(<HomePrayerSection prayers={schedule} tomorrow={null} selectedDate="2026-10-23" historical hasLocation error="" onRetry={()=>{}}/>);expect(interval).not.toHaveBeenCalledWith(expect.any(Function),1000);
 await act(async()=>root!.render(<HomePrayerSection prayers={null} tomorrow={null} selectedDate="2026-10-24" historical={false} hasLocation error="" onRetry={()=>{}}/>));expect(interval).not.toHaveBeenCalledWith(expect.any(Function),1000);
});




