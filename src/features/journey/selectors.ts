import { dateInZone, prayerInstant, timetableNames } from '../home/homePresentation';
import { countersForDay } from '../home/tasbeehData';
import { reflectionForDay } from '../home/homeData';
import { routine } from '../learn/adhkarLibrary';
import { collectTime, shiftCalendarDay } from './timeContext';
import type { JourneyInput, JourneyContext, Practice, PrayerEnvelope, RoutineEvidence, TimeContext } from './types';

const sameLocation=(a:PrayerEnvelope['location'],b:JourneyInput['state']['profile']['location'])=>!!a&&!!b&&typeof b.city==='string'&&typeof b.country==='string'&&Number.isInteger(a.method)&&a.method>=0&&a.method<=99&&typeof a.city==='string'&&typeof a.country==='string'&&a.city.trim().toLowerCase()===b.city.trim().toLowerCase()&&a.country.trim().toLowerCase()===b.country.trim().toLowerCase()&&a.method===b.method;
function prayerEvents(input:JourneyInput,time:TimeContext):JourneyContext['prayers'] {
  const result:JourneyContext['prayers'][number][]=[];
  for(const envelope of Array.isArray(input.prayerSchedules)?input.prayerSchedules:[]){
    if(!envelope||!sameLocation(envelope.location,input.state.profile?.location))continue;
    const {schedule,fetchedAt,expiresAt}=envelope;
    if(!schedule?.date||!schedule.timezone||!schedule.timings||!Number.isFinite(fetchedAt)||!Number.isFinite(expiresAt)||fetchedAt>time.now||expiresAt<=time.now||expiresAt<=fetchedAt||time.now-fetchedAt>=86400000)continue;
    try {
      const today=dateInZone(time.now,schedule.timezone),tomorrow=shiftCalendarDay(today,1);
      if(schedule.date!==today&&schedule.date!==tomorrow)continue;
      const stamps=timetableNames.map(name=>prayerInstant(schedule.date!,schedule.timings[name],schedule.timezone));
      if(stamps.some((at,i)=>at===null||(i>0&&at<=stamps[i-1]!)))continue;
      timetableNames.forEach((name,i)=>{if(name!=='Sunrise'&&(schedule.date===today||name==='Fajr'))result.push({name,at:stamps[i]!,date:schedule.date!,timeZone:schedule.timezone!,expiresAt:Math.min(expiresAt,fetchedAt+86400000)});});
    }catch{/* Unusable provider metadata cannot produce prayer advice. */}
  }
  // Reject contradictory duplicate provider inputs rather than select by array order.
  const grouped=new Map<string,typeof result>();
  for(const event of result){const key=`${event.timeZone}|${event.date}|${event.name}`;grouped.set(key,[...(grouped.get(key)??[]),event]);}
  return [...grouped.values()].flatMap(events=>new Set(events.map(e=>e.at)).size===1?[{...events[0],expiresAt:Math.min(...events.map(e=>e.expiresAt))}]:[]).sort((a,b)=>a.at-b.at||(a.name<b.name?-1:a.name>b.name?1:0));
}
function routineEvidence(input:JourneyInput,time:TimeContext,mode:'morning'|'evening') {
  const rows=routine(mode); // Always the existing full, unfiltered catalogue.
  const available=input.content?.[mode==='morning'?'morningAdhkar':'eveningAdhkar']===true&&rows.length>0&&rows.every(row=>row.source?.trim()&&row.content?.trim()&&row.translation?.trim());
  const compatible=input.recordsTimeZone===time.timeZone;
  let completion:RoutineEvidence='unknown';
  if(available&&compatible){
    const validTargets=rows.every(row=>Number.isSafeInteger(row.count)&&Number(row.count)>0);
    const counts=rows.map(row=>input.state.adhkarCounts?.[time.date]?.[`${mode}-${row.order}`]??0);
    if(validTargets&&counts.every(count=>Number.isSafeInteger(count)&&count>=0))completion=rows.every((row,i)=>counts[i]>=Number(row.count))?'completed':'incomplete';
  }
  return {available,completion,sourceIds:available?rows.map(row=>`seen-arabic:morning-evening-en:${mode}:${row.order}`):[]};
}
export function collectJourneyContext(input:JourneyInput):JourneyContext|null {
  if(!input?.state||input.ownerReady!==true||input.preferences?.enabled!==true)return null;
  const time=collectTime(input.now,input.timeZone,input.selectedDate);if(!time)return null;
  const {state,preferences}=input,compatible=input.recordsTimeZone===time.timeZone;
  const progress=state.quran?.progress;
  const chapters=Array.isArray(input.quranChapters)?input.quranChapters:[];
  const matches=progress?chapters.filter(c=>c&&typeof c==='object'&&c.number===progress.surahId):[];
  const chapter=matches.length===1?matches[0]:undefined;
  const quran=progress&&chapter&&Number.isInteger(progress.surahId)&&progress.surahId>=1&&progress.surahId<=114&&Number.isInteger(progress.ayah)&&progress.ayah>0&&Number.isInteger(chapter.numberOfAyahs)&&chapter.numberOfAyahs>0&&chapter.numberOfAyahs<=286&&progress.ayah<=chapter.numberOfAyahs&&typeof chapter.englishName==='string'&&chapter.englishName.trim()?{surahId:progress.surahId,surahName:chapter.englishName,ayah:progress.ayah}:undefined;
  const selected=Array.isArray(preferences.routines?.counterIds)?preferences.routines.counterIds:[];
  const marker=input.lastDhikr;
  const markerValid=!!marker&&marker.date===time.date&&marker.timeZone===time.timeZone&&Number.isFinite(marker.at)&&marker.at>=time.dayStart&&marker.at<=time.now;
  // countersForDay is a read-only existing helper; it preserves hidden/deleted semantics.
  const history=Array.isArray(state.tasbeehHistory)?state.tasbeehHistory.filter(row=>row&&typeof row==='object'):[];
  const daily=countersForDay({...state,tasbeehHistory:history},time.date);
  const duplicateIds=new Set(daily.filter((row,i)=>daily.findIndex(other=>other.id===row.id)!==i).map(row=>row.id));
  const counters=daily.filter(row=>(compatible||markerValid&&row.id===marker!.counterId)&&selected.includes(row.id)&&!duplicateIds.has(row.id)&&typeof row.id==='string'&&!!row.id&&row.id.length<=128&&typeof row.name==='string'&&!!row.name.trim()&&Number.isSafeInteger(row.count)&&row.count>=0)
    .map(({id,name,count})=>({id,name,count})).sort((a,b)=>{
      if(markerValid&&(a.id===marker!.counterId)!==(b.id===marker!.counterId))return a.id===marker!.counterId?-1:1;
      return a.id<b.id?-1:a.id>b.id?1:0;
    });
  const practices:Practice[]=['morning-adhkar','evening-adhkar','quran','dhikr','reflection'];
  const linkedCompleted=compatible?practices.filter(activity=>{const id=preferences.linkedHabitIds?.[activity];return typeof id==='string'&&Array.isArray(state.habits)&&state.habits.some(h=>h&&h.id===id)&&state.logs?.[time.date]?.[id]==='done';}):[];
  const completions=(Array.isArray(input.completions)?input.completions:[]).filter(marker=>marker&&practices.includes(marker.activity)&&marker.date===time.date&&marker.timeZone===time.timeZone&&(marker.targetKey===undefined||typeof marker.targetKey==='string'&&!!marker.targetKey)&&(marker.periodKey===undefined||typeof marker.periodKey==='string'&&!!marker.periodKey)).map(marker=>({...marker}));
  const dismissals=(Array.isArray(input.dismissals)?input.dismissals:[]).filter(marker=>marker&&typeof marker.recommendationId==='string'&&Number.isFinite(marker.expiresAt)&&marker.expiresAt>time.now).map(marker=>({...marker}));
  return {time,preferences,prayers:prayerEvents(input,time),quran,counters,
    routines:{'morning-adhkar':routineEvidence(input,time,'morning'),'evening-adhkar':routineEvidence(input,time,'evening')},
    reflectionAvailable:input.content?.reflection===true&&!!reflectionForDay(time.date),linkedCompleted,completions,dismissals,
    reflectionRecorded:compatible&&Array.isArray(state.learnNotes)&&state.learnNotes.some(note=>note&&note.date===time.date)};
}
