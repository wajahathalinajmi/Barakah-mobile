import { evaluateWindows, type WindowScheduleInput } from '../src/features/practice/windows';
import { coreWindowDefinitions } from '../src/features/practice/windowDefinitions';
// Synthetic wall times for mechanics only; not a prayer calculation or religious schedule.
const date='2026-11-09';
const timings=()=>({Fajr:'05:00',Sunrise:'07:00',Dhuhr:'12:00',Asr:'15:00',Sunset:'18:00',Maghrib:'18:00',Isha:'20:00'});
const schedule=(timezone='UTC',requestedDate=date):{timings:Record<string,string>;timezone:string;requestedDate:string}=>({timings:timings(),timezone,requestedDate});
const zones=[['UTC','Z'],['Asia/Kolkata','+05:30'],['America/New_York','-05:00']] as const;
const edges=[[-1000,'upcoming'],[0,'active']] as const;
const cases=zones.flatMap(([zone,offset])=>(['morning','evening'] as const).flatMap(window=>{
 const start=Date.parse(`${date}T${window==='morning'?'05:00':'15:00'}:00${offset}`),end=Date.parse(`${date}T${window==='morning'?'07:00':'18:00'}:00${offset}`);
 return [...edges.map(([delta,status])=>({zone,window,start,end,now:start+delta,status})),{zone,window,start,end,now:end-1000,status:'active'},{zone,window,start,end,now:end,status:'ended'}];
}));
test.each(cases)('half-open boundary $zone $window $now -> $status',c=>{
 const result=evaluateWindows(schedule(c.zone),c.now).find(w=>w.windowId===c.window);
 expect(result).toMatchObject({localDate:date,timeZone:c.zone,startInstant:c.start,endInstant:c.end,status:c.status,definitionVersion:1,draft:true,timingBasis:'provider'});
});
const dst=[['2026-03-08','-04:00'],['2026-11-01','-05:00']] as const;
test.each(dst)('DST transition day %s uses provider-zone instants %s',(day,offset)=>{
 for(const [window,startClock,endClock] of [['morning','05:00','07:00'],['evening','15:00','18:00']] as const){
  const start=Date.parse(`${day}T${startClock}:00${offset}`),end=Date.parse(`${day}T${endClock}:00${offset}`);
  for(const [now,status] of [[start-1000,'upcoming'],[start,'active'],[end-1000,'active'],[end,'ended']] as const){
   expect(evaluateWindows(schedule('America/New_York',day),now).find(w=>w.windowId===window)).toMatchObject({startInstant:start,endInstant:end,status});
  }
 }
});
test.each([['2026-03-08','02:30'],['2026-11-01','01:30']])('unresolved DST Fajr omits morning only on %s',(day,clock)=>{
 const i=schedule('America/New_York',day);i.timings.Fajr=clock;
 expect(evaluateWindows(i,Date.parse(`${day}T17:00:00Z`)).map(w=>w.windowId)).toEqual(['evening']);
});
test('unresolved DST Sunset does not guess an instant or silently choose a proxy',()=>{
 const i=schedule('America/New_York','2026-03-08');Object.assign(i.timings,{Fajr:'00:05',Sunrise:'00:10',Dhuhr:'00:20',Asr:'00:30',Sunset:'02:30',Maghrib:'03:30',Isha:'04:00'});
 expect(evaluateWindows(i,Date.parse('2026-03-08T16:00:00Z')).map(w=>w.windowId)).toEqual(['morning']);
});
test.each([undefined,'','25:00','18:00oops','not-a-time'])('missing/malformed Sunset uses a flagged valid proxy: %p',value=>{
 const i=schedule();(i.timings as Record<string,unknown>).Sunset=value;
 const result=evaluateWindows(i,Date.parse(date+'T16:00:00Z'));
 expect(result.find(w=>w.windowId==='evening')).toMatchObject({timingBasis:'maghrib-proxy',endInstant:Date.parse(date+'T18:00:00Z')});
 expect(result.find(w=>w.windowId==='morning')?.timingBasis).toBe('provider');
});
test('usable Sunset takes precedence over absent/malformed Maghrib',()=>{
 const i=schedule();i.timings.Maghrib='bad';expect(evaluateWindows(i,Date.parse(date+'T16:00:00Z')).find(w=>w.windowId==='evening')?.timingBasis).toBe('provider');
});
test.each(['Fajr','Sunrise','Dhuhr','Asr','Isha'])('missing anchor %s omits its dependent windows',anchor=>{
 const i=schedule();delete i.timings[anchor];
 const expected=anchor==='Dhuhr'?[]:anchor==='Fajr'||anchor==='Sunrise'?['evening']:['morning'];
 expect(evaluateWindows(i,Date.parse(date+'T12:00:00Z')).map(w=>w.windowId)).toEqual(expected);
});
test.each(['5:00','24:00','05:60','05:00garbage','05:00 arbitrary suffix',' 05:00'])('malformed morning anchor %p is not corrected',clock=>{
 const i=schedule();i.timings.Fajr=clock;expect(evaluateWindows(i,Date.parse(date+'T12:00:00Z')).map(w=>w.windowId)).toEqual(['evening']);
});
test.each([['Fajr','07:00','morning'],['Sunrise','12:00','morning'],['Asr','12:00','evening'],['Sunset','14:00','evening'],['Isha','18:00','evening']])('contradictory %s=%s omits %s, no proxy guessing',(anchor,clock,affected)=>{
 const i=schedule();i.timings[anchor]=clock;expect(evaluateWindows(i,Date.parse(date+'T12:00:00Z')).some(w=>w.windowId===affected)).toBe(false);
});
test('contradictions affecting both chains return none',()=>{
 const i=schedule();i.timings.Sunrise='13:00';i.timings.Asr='11:00';expect(evaluateWindows(i,Date.parse(date+'T12:00:00Z'))).toEqual([]);
});
test('no valid Sunset and no valid Maghrib omits evening',()=>{
 const i=schedule();delete i.timings.Sunset;delete i.timings.Maghrib;expect(evaluateWindows(i,Date.parse(date+'T16:00:00Z')).map(w=>w.windowId)).toEqual(['morning']);
});
test.each(['2026-11-08','2026-11-10','2026-02-30','2026-11-9','bad'])('stale/historical/future/malformed requested date %s returns none',requestedDate=>{
 expect(evaluateWindows(schedule('UTC',requestedDate),Date.parse(date+'T12:00:00Z'))).toEqual([]);
});
test('today is the provider-local day, not the laptop/UTC day',()=>{
 const now=Date.parse('2026-11-08T20:00:00Z');expect(evaluateWindows(schedule('Asia/Kolkata'),now)).toHaveLength(2);expect(evaluateWindows(schedule(),now)).toEqual([]);
});
test.each(['','Mars/Olympus','+05:30'])('unusable/non-IANA timezone %p returns none',zone=>{expect(evaluateWindows(schedule(zone),Date.parse(date+'T12:00:00Z'))).toEqual([]);});
test.each([NaN,Infinity,-Infinity,1e100])('invalid nowInstant %p returns none',now=>{expect(evaluateWindows(schedule(),now)).toEqual([]);});
test('missing schedule has no clock fallback or bedtime/extended result',()=>{
 for(const i of [null,undefined,{},[],{...schedule(),timings:{}},{...schedule(),timings:null}])expect(evaluateWindows(i as WindowScheduleInput,Date.parse(date+'T06:00:00Z'))).toEqual([]);
 expect(coreWindowDefinitions).toHaveLength(2);expect(coreWindowDefinitions.every(d=>d.extended.endpoint==='unset'&&d.extended.enabled===false&&d.review==='draft')).toBe(true);
});
test('same frozen input produces identical output without ambient clock/network/randomness',()=>{
 const i=schedule();Object.freeze(i.timings);Object.freeze(i);const before=JSON.stringify(i);
 const clock=jest.spyOn(Date,'now').mockImplementation(()=>{throw Error('Ambient clock');}),network=jest.spyOn(globalThis,'fetch').mockImplementation(()=>{throw Error('Network');}),random=jest.spyOn(Math,'random').mockImplementation(()=>{throw Error('Random');});
 try{const now=Date.parse(date+'T06:00:00Z');expect(evaluateWindows(i,now)).toEqual(evaluateWindows(i,now));expect(JSON.stringify(i)).toBe(before);expect(network).not.toHaveBeenCalled();}finally{clock.mockRestore();network.mockRestore();random.mockRestore();}
});
test('static definitions and returned instances cannot be mutated to enable extended tiers',()=>{
 expect(Object.isFrozen(coreWindowDefinitions)).toBe(true);expect(Object.isFrozen(coreWindowDefinitions[0].extended)).toBe(true);
 const result=evaluateWindows(schedule(),Date.parse(date+'T06:00:00Z'));expect(Object.isFrozen(result)).toBe(true);expect(result.every(Object.isFrozen)).toBe(true);
});
