import { activePeriod } from './timeContext';
import type { Activity, JourneyContext, LocalWindow, Period, Practice, Recommendation } from './types';

export const priorities:Readonly<Record<Activity,number>>=Object.freeze({prayer:100,'morning-adhkar':70,'evening-adhkar':70,quran:65,dhikr:50,reflection:30});
// Optional app windows, NOT assertions about religiously prescribed timings.
const defaults:Partial<Record<Practice,readonly LocalWindow[]>>={
  'morning-adhkar':[{id:'morning',start:'05:00',end:'11:00'}],
  'evening-adhkar':[{id:'evening',start:'17:00',end:'22:00'}],
};
function periodFor(context:JourneyContext,activity:Practice):Period|null {
  const windows=context.preferences.windows?.[activity];
  return activePeriod(context.time,windows===undefined?defaults[activity]??[]:windows);
}
function candidate(context:JourneyContext,activity:Activity,period:Period,targetKey:string,details:Pick<Recommendation,'slot'|'explanation'|'destination'|'sourceIds'>):Recommendation {
  return {id:['journey-v1',activity,context.time.timeZone,context.time.date,period.key,targetKey].map(encodeURIComponent).join('|'),ruleVersion:1,activity,priority:priorities[activity],validFrom:period.start,expiresAt:period.end,periodKey:period.key,targetKey,...details};
}
export function prayerRule(context:JourneyContext):Recommendation[] {
  if(context.preferences.categories?.prayer!==true)return [];
  const lead=context.preferences.prayerLeadMinutes===undefined?15:context.preferences.prayerLeadMinutes;
  if(!Number.isInteger(lead)||lead<1||lead>60)return [];
  const event=context.prayers.find(e=>e.at>context.time.now&&e.at-context.time.now<=lead*60000);
  if(!event)return [];
  const minutes=Math.ceil((event.at-context.time.now)/60000);
  return [candidate(context,'prayer',{key:`prayer:${event.timeZone}:${event.date}:${event.name}:${event.at}`,start:Math.max(context.time.dayStart,event.at-lead*60000),end:Math.min(event.at,event.expiresAt,context.time.dayEnd),startDate:context.time.date},`${event.name}:${event.at}`,{
    slot:'prayer',explanation:`${event.name} begins in ${minutes} ${minutes===1?'minute':'minutes'} for your saved location.`,
    destination:{kind:'prayer',prayer:event.name,date:event.date,timeZone:event.timeZone,at:event.at},sourceIds:[`aladhan:timingsByCity:${event.date}:${event.name}`],
  })];
}
export function adhkarRule(context:JourneyContext,mode:'morning'|'evening'):Recommendation[] {
  const activity=mode==='morning'?'morning-adhkar':'evening-adhkar';
  if(context.preferences.categories?.[activity]!==true||context.preferences.routines?.[mode]!==true||!context.routines[activity].available||context.routines[activity].completion==='completed')return [];
  const period=periodFor(context,activity);if(!period)return [];
  return [candidate(context,activity,period,mode,{slot:'dhikr',explanation:mode==='morning'?'Your morning adhkar collection is ready when you have a quiet moment.':'You can return to your evening adhkar here.',destination:{kind:'adhkar',mode},sourceIds:context.routines[activity].sourceIds.slice()})];
}
export function quranRule(context:JourneyContext):Recommendation[] {
  if(context.preferences.categories?.quran!==true||!context.quran)return [];
  const period=periodFor(context,'quran');if(!period)return [];
  const {surahId,surahName,ayah}=context.quran;
  return [candidate(context,'quran',period,`${surahId}:${ayah}`,{slot:'quran',explanation:`Continue from your saved place: ${surahName}, ayah ${ayah}.`,destination:{kind:'quran',surahId,ayah},sourceIds:[`quran:${surahId}:${ayah}`]})];
}
export function dhikrRule(context:JourneyContext):Recommendation[] {
  if(context.preferences.categories?.dhikr!==true)return [];
  const period=periodFor(context,'dhikr');if(!period)return [];
  return context.counters.map(counter=>candidate(context,'dhikr',period,counter.id,{slot:'dhikr',explanation:'Your saved dhikr counter is available if you would like to continue.',destination:{kind:'dhikr-counter',counterId:counter.id,date:context.time.date},sourceIds:[`user-counter:${encodeURIComponent(counter.id)}:${context.time.date}`]}));
}
export function reflectionRule(context:JourneyContext):Recommendation[] {
  if(context.preferences.categories?.reflection!==true||!context.reflectionAvailable||context.reflectionRecorded)return [];
  const period=periodFor(context,'reflection');if(!period)return [];
  return [candidate(context,'reflection',period,context.time.date,{slot:'reflection',explanation:'Would a short reflection feel useful?',destination:{kind:'notes',promptDate:context.time.date},sourceIds:[`app-authored:daily-reflection:${context.time.date}`]})];
}
export function collectCandidates(context:JourneyContext):Recommendation[] {
  return [...prayerRule(context),...adhkarRule(context,'morning'),...adhkarRule(context,'evening'),...quranRule(context),...dhikrRule(context),...reflectionRule(context)];
}
