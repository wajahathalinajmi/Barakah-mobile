import { defaultTrackerState } from '../src/types/tracker';
import { prayerInstant } from '../src/features/home/homePresentation';
import type { JourneyInput, PrayerEnvelope } from '../src/features/journey/types';
export type Mutable<T> = T extends readonly (infer V)[] ? Mutable<V>[] : T extends object ? {-readonly [K in keyof T]:Mutable<T[K]>}:T;
export const day='2026-10-25',zone='Asia/Kolkata';
export function envelope(now:number,date=day,timeZone=zone):Mutable<PrayerEnvelope> {
 return {location:{city:'Mumbai',country:'India',method:3},fetchedAt:now-1000,expiresAt:now+3600000,
  schedule:{date,timezone:timeZone,methodName:'Fixture method',timings:{Fajr:'05:22',Sunrise:'06:36',Dhuhr:'12:23',Asr:'15:43',Maghrib:'18:09',Isha:'19:19'}}};
}
export function fixture(localTime='08:00',date=day,timeZone=zone):Mutable<JourneyInput> {
 const now=prayerInstant(date,localTime,timeZone)!;if(now===null)throw Error('Invalid fixture time');
 const state=defaultTrackerState();state.profile.location={city:'Mumbai',country:'India',method:3};
 state.habits=[{id:'habit-quran',name:'Read',category:'Qur’an'}];
 state.quran.progress={surahId:2,surahName:'Stored label',ayah:127};
 state.tasbeehHistory=[{id:'b',name:'User-entered B',date,count:3},{id:'a',name:'User-entered A',date,count:2}];
 return {now,timeZone,selectedDate:date,ownerReady:true,state,recordsTimeZone:timeZone,
  preferences:{enabled:true,categories:{prayer:true,'morning-adhkar':true,'evening-adhkar':true,quran:true,dhikr:true,reflection:true},routines:{morning:true,evening:true,counterIds:['b','a']},windows:{quran:[{id:'reading',start:'00:00',end:'23:59'}],dhikr:[{id:'counting',start:'00:00',end:'23:59'}],reflection:[{id:'reflection',start:'17:00',end:'22:00'}]}},
  prayerSchedules:[envelope(now,date,timeZone)],quranChapters:[{number:2,englishName:'Al-Baqarah',numberOfAyahs:286}],content:{morningAdhkar:true,eveningAdhkar:true,reflection:true}};
}
export function freeze<T>(value:T):T {
 if(value&&typeof value==='object'){Object.freeze(value);Object.values(value).forEach(freeze);}return value;
}
