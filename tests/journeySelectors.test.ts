import { collectJourneyContext } from '../src/features/journey/selectors';
import { routine } from '../src/features/learn/adhkarLibrary';
import * as library from '../src/features/learn/adhkarLibrary';
import { fixture,day,zone,envelope } from './journeyFixtures';

describe('journey selectors reuse existing tracker/content contracts',()=>{
 it('builds a minimal snapshot without changing saved progress labels',()=>{const input=fixture(),context=collectJourneyContext(input)!;expect(context.quran).toEqual({surahId:2,surahName:'Al-Baqarah',ayah:127});expect(input.state.quran.progress?.surahName).toBe('Stored label');expect(context.counters.map(row=>row.id)).toEqual(['a','b']);});
 it.each(['morning','evening'] as const)('uses the full unfiltered %s source routine for recorded completion',mode=>{
  const input=fixture();input.state.adhkarCounts[day]={};const rows=routine(mode),key=mode==='morning'?'morning-adhkar':'evening-adhkar';
  expect(collectJourneyContext(input)!.routines[key].sourceIds).toHaveLength(rows.length);
  input.state.adhkarCounts[day][`${mode}-${rows[0].order}`]=Number(rows[0].count);
  expect(collectJourneyContext(input)!.routines[key].completion).toBe('incomplete');
  rows.forEach(row=>{input.state.adhkarCounts[day][`${mode}-${row.order}`]=Number(row.count);});
  expect(collectJourneyContext(input)!.routines[key].completion).toBe('completed');
 });
 it.each([undefined,'UTC','invalid'])('does not infer routine or habit completion with records zone %s',recordsTimeZone=>{
  const input=fixture();input.recordsTimeZone=recordsTimeZone;input.preferences.linkedHabitIds={quran:'habit-quran'};input.state.logs[day]={'habit-quran':'done'};
  expect(collectJourneyContext(input)!.linkedCompleted).toEqual([]);expect(collectJourneyContext(input)!.routines['morning-adhkar'].completion).toBe('unknown');expect(collectJourneyContext(input)!.counters).toEqual([]);
 });
 it('treats malformed counts as unknown, not completed',()=>{const input=fixture();input.state.adhkarCounts[day]={'morning-1':-1};expect(collectJourneyContext(input)!.routines['morning-adhkar'].completion).toBe('unknown');});
 it('only uses explicitly linked, still-existing habits for completion',()=>{const input=fixture();input.state.logs[day]={'habit-quran':'done'};expect(collectJourneyContext(input)!.linkedCompleted).toEqual([]);input.preferences.linkedHabitIds={quran:'habit-quran'};expect(collectJourneyContext(input)!.linkedCompleted).toEqual(['quran']);input.state.habits=[];expect(collectJourneyContext(input)!.linkedCompleted).toEqual([]);});
 it('does not expose hidden, previous-day, unselected or invalid counters',()=>{const input=fixture();input.state.tasbeehHistory[0].hidden=true;input.state.tasbeehHistory.push({id:'old',name:'old',date:'2026-10-24',count:8},{id:'other',name:'other',date:day,count:1});expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['a']);input.state.tasbeehHistory[1].count=-1;expect(collectJourneyContext(input)!.counters).toEqual([]);});
 it('rejects duplicate counter identities',()=>{const input=fixture();input.state.tasbeehHistory.push({...input.state.tasbeehHistory[1]});expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['b']);});
 it('prioritizes a genuine dated last interaction without inferring recency from array order',()=>{const input=fixture();input.lastDhikr={counterId:'b',date:day,timeZone:zone,at:input.now-1};expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['b','a']);input.lastDhikr.at=input.now+1;expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['a','b']);});
 it('accepts an attested last-active record without claiming every record shares its zone',()=>{const input=fixture();delete input.recordsTimeZone;input.lastDhikr={counterId:'b',date:day,timeZone:zone,at:input.now-1};expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['b']);});
 it.each(['timezone','date','city','method','expiry','age','future','missing-time','bad-order'])('rejects unsafe prayer envelope: %s',problem=>{
  const input=fixture('18:00'),e=input.prayerSchedules![0];
  if(problem==='timezone')e.schedule.timezone='invalid';if(problem==='date')e.schedule.date='2026-10-24';if(problem==='city')e.location.city='Elsewhere';if(problem==='method')e.location.method=4;if(problem==='expiry')e.expiresAt=input.now;if(problem==='age')e.fetchedAt=input.now-86400000;if(problem==='future')e.fetchedAt=input.now+1;if(problem==='missing-time')delete e.schedule.timings.Fajr;if(problem==='bad-order')e.schedule.timings.Dhuhr='23:00';
  expect(collectJourneyContext(input)!.prayers).toEqual([]);
 });
 it('rejects conflicting duplicated prayer events independent of input ordering',()=>{const input=fixture('18:00');const second=envelope(input.now);second.schedule.timings.Maghrib='18:10';input.prayerSchedules!.push(second);expect(collectJourneyContext(input)!.prayers.some(p=>p.name==='Maghrib')).toBe(false);});
 it('keeps exact duplicate schedule inputs deterministic and excludes sunrise',()=>{const input=fixture();input.prayerSchedules!.push(envelope(input.now));const events=collectJourneyContext(input)!.prayers;expect(events).toHaveLength(5);expect(events.some(e=>e.name==='Sunrise')).toBe(false);});
 it('omits Quran targets without verified chapter metadata',()=>{const input=fixture();input.quranChapters=[];expect(collectJourneyContext(input)!.quran).toBeUndefined();});
 it.each([0,287,NaN,1.5])('rejects invalid saved ayah %s',ayah=>{const input=fixture();input.state.quran.progress!.ayah=ayah;expect(collectJourneyContext(input)!.quran).toBeUndefined();});
 it('rejects an ayah beyond the particular surah and ambiguous chapter identities',()=>{const input=fixture();input.quranChapters![0].numberOfAyahs=126;expect(collectJourneyContext(input)!.quran).toBeUndefined();input.quranChapters!.push({...input.quranChapters![0]});expect(collectJourneyContext(input)!.quran).toBeUndefined();});
 it('only treats saved notes as daily completion when record timezone is compatible',()=>{const input=fixture();input.state.learnNotes=[{id:'note',title:'Private',body:'Do not inspect or emit',date:day}];expect(collectJourneyContext(input)!.reflectionRecorded).toBe(true);input.recordsTimeZone='UTC';expect(collectJourneyContext(input)!.reflectionRecorded).toBe(false);});
});

it('treats unknown/nonpositive source targets as unknown without inventing a count',()=>{
 const input=fixture(),rows=routine('morning'),spy=jest.spyOn(library,'routine').mockReturnValue(rows.map((row,i)=>i===0?{...row,count:0}:row));
 try{expect(collectJourneyContext(input)!.routines['morning-adhkar'].completion).toBe('unknown');}finally{spy.mockRestore();}
});
it('does not advertise an empty or uncited source catalogue',()=>{
 const input=fixture(),spy=jest.spyOn(library,'routine').mockReturnValue([]);
 try{expect(collectJourneyContext(input)!.routines['morning-adhkar'].available).toBe(false);spy.mockReturnValue([{order:1,content:'Fixture',translation:'Fixture',count:1,source:''}]);expect(collectJourneyContext(input)!.routines['morning-adhkar'].available).toBe(false);}finally{spy.mockRestore();}
});
it('handles malformed legacy rows without normalizing, writing or throwing',()=>{
 const input=fixture();(input.state.tasbeehHistory as unknown[]).push(null);(input.state.habits as unknown[]).push(null);(input.state.learnNotes as unknown[]).push(null);(input.quranChapters as unknown[]).push(null);input.preferences.linkedHabitIds={quran:'missing'};
 expect(()=>collectJourneyContext(input)).not.toThrow();expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['a','b']);
});
it.each([['2026-10-24',zone], [day,'UTC']])('ignores last-activity evidence with incompatible date or zone %s %s',(date,timeZone)=>{
 const input=fixture();input.lastDhikr={counterId:'b',date,timeZone,at:input.now-1};expect(collectJourneyContext(input)!.counters.map(row=>row.id)).toEqual(['a','b']);
});
