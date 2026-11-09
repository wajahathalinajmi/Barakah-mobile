import type {JourneyAccess} from '../../config/featureFlags';
import type {WindowScheduleInput} from './windows';
import {practiceIdentity} from './environment';
import {practiceEnvironment} from './eligibility';
export type PracticeTestTime=Readonly<{owner:string;nowInstant:number;schedule:WindowScheduleInput}>;
let current:PracticeTestTime|undefined,version=0;
const listeners=new Set<()=>void>();
export const subscribePracticeTestTime=(fn:()=>void)=>{listeners.add(fn);return ()=>{listeners.delete(fn);};};
export const practiceTestVersion=()=>version;
export function practiceTestAllowed(access:JourneyAccess):boolean{return practiceEnvironment(practiceIdentity())==='staging'&&access.eligible&&access.spiritualJourneyEnabled;}
export function setPracticeTestTime(value:PracticeTestTime,access:JourneyAccess):boolean{
 if(!practiceTestAllowed(access)||!value.owner||!Number.isFinite(value.nowInstant))return false;
 if(typeof value.schedule.timezone!=='string'||!value.schedule.timezone)return false;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value.schedule.requestedDate))return false;
 try{new Intl.DateTimeFormat('en',{timeZone:value.schedule.timezone}).format(value.nowInstant);}catch{return false;}
 if(!['Fajr','Sunrise','Dhuhr','Asr','Sunset','Maghrib','Isha'].every(k=>/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value.schedule.timings[k])))return false;
 current={owner:value.owner,nowInstant:value.nowInstant,schedule:{...value.schedule,timings:{...value.schedule.timings}}};version++;listeners.forEach(fn=>fn());return true;
}
export function readPracticeTestTime(owner:string|null,access:JourneyAccess):PracticeTestTime|undefined{
 if(!practiceTestAllowed(access)||current?.owner!==owner)return;
 return current?{...current,schedule:{...current.schedule,timings:{...current.schedule.timings}}}:undefined;
}
export function clearPracticeTestTime(){current=undefined;version++;listeners.forEach(fn=>fn());}
