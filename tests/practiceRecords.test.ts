import { defaultTrackerState, type TrackerState } from '../src/types/tracker';
import { confirmPractice, undoPractice, readPractice, PracticeError, assertScalarTree, type ConfirmPracticeInput } from '../src/features/practice/records';
import { resolvePracticePreferences, setWindowEnabled, setLinkedIntention, setQuranResumeInCard, resetPreferences } from '../src/features/practice/preferences';
import { selectPracticeWindowState } from '../src/features/practice/selectors';
import { evaluateWindows } from '../src/features/practice/windows';
import { SyntheticCloud,client,date,key } from './practiceSyncFixtures';
import type { Doc } from '../src/services/trackerProtocol';
const owner={ownerId:'synthetic-A',activeOwnerId:'synthetic-A'};
const schedule={requestedDate:date,timezone:'Asia/Kolkata',timings:{Fajr:'05:00',Sunrise:'07:00',Dhuhr:'12:00',Asr:'15:00',Sunset:'18:00',Maghrib:'18:00',Isha:'20:00'}};
const input=(evening=false):ConfirmPracticeInput=>{const nowInstant=Date.parse(date+(evening?'T16:00:00+05:30':'T06:00:00+05:30'));return {...owner,environmentIdentity:'com.barakah.spiritualtracker.staging',journey:{eligible:true,spiritualJourneyEnabled:true},contentVersion:'seen-me-1',schedule,nowInstant,window:evaluateWindows(schedule,nowInstant).find(w=>w.windowId===(evening?'evening':'morning'))!};};
function initial(){return {...defaultTrackerState(),habits:[{id:'synthetic-intention',name:'Synthetic fixture',category:'Personal'}]};}
function enabled(link=false){let state=setWindowEnabled(initial(),'morning',true);if(link)state=setLinkedIntention(state,'morning','synthetic-intention');return state;}
const sessions:ReturnType<typeof client>[]=[];afterEach(()=>sessions.splice(0).forEach(c=>c.session.dispose()));
const make=(cloud:SyntheticCloud,snapshot?:Parameters<typeof client>[1])=>{const c=client(cloud,snapshot);sessions.push(c);return c;};
test('defaults resolve from absence, counters, logs and opening do not auto-confirm',()=>{
 const state=initial();state.adhkarCounts[date]={'morning-1':100};state.logs[date]={'synthetic-intention':'done'};
 expect(resolvePracticePreferences()).toEqual({morning:{enabled:false,timingReference:'core'},evening:{enabled:false,timingReference:'core'},quranResumeInCard:false});
 expect(readPractice(state)).toBeUndefined();expect(selectPracticeWindowState(state,input().window,true)).toBe('not-started');
});
test('confirmation writes only scalar contract and is idempotent',()=>{
 const state=enabled(),next=confirmPractice(state,input());expect(readPractice(next)?.windows?.[key]).toEqual({localDate:date,windowId:'morning',windowDefinitionVersion:1,contentVersion:'seen-me-1',scope:'collection'});assertScalarTree(next.practice);expect(confirmPractice(next,input())).toBe(next);
});
test('linked confirm atomically returns record and done; undo never changes intention',()=>{
 const state=enabled(true),next=confirmPractice(state,input());expect(next.logs[date]['synthetic-intention']).toBe('done');expect(readPractice(next)?.windows?.[key].link).toEqual({intentionId:'synthetic-intention',wroteLog:true});
 const undone=undoPractice(next,key,owner);expect(undone.logs).toBe(next.logs);expect(undone.practice).not.toHaveProperty('windows');expect(undoPractice(undone,key,owner)).toBe(undone);
});
test('already done records wroteLog false without rewriting logs',()=>{
 const state=enabled(true);state.logs[date]={'synthetic-intention':'done'};const next=confirmPractice(state,input());expect(readPractice(next)?.windows?.[key].link?.wroteLog).toBe(false);expect(next.logs).toBe(state.logs);
});
test('Done-only creates no intention log',()=>{const state=enabled(),next=confirmPractice(state,input());expect(next.logs).toBe(state.logs);expect(readPractice(next)?.windows?.[key]).not.toHaveProperty('link');});
test('two windows can link same habit; undo each leaves shared log done',()=>{
 let state=setLinkedIntention(setWindowEnabled(enabled(true),'evening',true),'evening','synthetic-intention');state=confirmPractice(state,input());state=confirmPractice(state,input(true));expect(readPractice(state)?.windows?.[date+'|evening'].link?.wroteLog).toBe(false);
 state=undoPractice(undoPractice(state,key,owner),date+'|evening',owner);expect(state.logs[date]['synthetic-intention']).toBe('done');expect(state.practice).not.toHaveProperty('windows');
});
test('missing/deleted habit resolves unlinked and never creates a log',()=>{
 const state={...enabled(true),habits:[]};expect(resolvePracticePreferences(state).morning.linkedIntentionId).toBeUndefined();expect(confirmPractice(state,input()).logs).toBe(state.logs);
 expect(()=>setLinkedIntention(state,'morning','missing')).toThrow(PracticeError);
});
test('non-default setters omit defaults and reset removes keys',()=>{
 let state=setQuranResumeInCard(enabled(true),true);state=setLinkedIntention(setWindowEnabled(setQuranResumeInCard(state,false),'morning',false),'morning');expect(state.practice).toEqual({version:1});assertScalarTree(state.practice);
 const confirmed=confirmPractice(enabled(true),input());expect(resetPreferences(confirmed).practice).toEqual({version:1,windows:readPractice(confirmed)!.windows});expect(resetPreferences(initial())).not.toHaveProperty('practice');
});
test('unsupported namespace preserved and all writes fail closed',()=>{
 const state={...initial(),practice:{version:99,future:{keep:['x']}}};const before=JSON.stringify(state);
 for(const action of [()=>confirmPractice(state,input()),()=>undoPractice(state,key,owner),()=>setWindowEnabled(state,'morning',true),()=>setLinkedIntention(state,'morning'),()=>setQuranResumeInCard(state,true),()=>resetPreferences(state)])expect(action).toThrow(PracticeError);
 expect(resolvePracticePreferences(state).morning.enabled).toBe(false);expect(selectPracticeWindowState(state,input().window,true)).toBe('unavailable');expect(JSON.stringify(state)).toBe(before);
});
test.each(['owner','production','flag','content','window','disabled'] as const)('invalid %s rejected without partial write',kind=>{
 const state=kind==='disabled'?initial():enabled(true),args:{-readonly [K in keyof ConfirmPracticeInput]:ConfirmPracticeInput[K]}={...input()};const before=JSON.stringify(state);
 if(kind==='owner')args.activeOwnerId='synthetic-B';if(kind==='production')args.environmentIdentity='com.barakah.spiritualtracker';if(kind==='flag')args.journey={eligible:true,spiritualJourneyEnabled:false};if(kind==='content')args.contentVersion='wrong';if(kind==='window')args.window={...args.window,endInstant:args.window.endInstant+1};
 expect(()=>confirmPractice(state,args)).toThrow(PracticeError);expect(JSON.stringify(state)).toBe(before);
});
test('undo rejects different owner and inputs stay immutable',()=>{
 const state=enabled(true),args=input(),before=JSON.stringify({state,args});const next=confirmPractice(state,args);undoPractice(next,key,owner);expect(JSON.stringify({state,args})).toBe(before);expect(()=>undoPractice(next,key,{...owner,activeOwnerId:'B'})).toThrow(PracticeError);
});
test('selectors distinguish unavailable, passed, active and explicit confirmation',()=>{
 const state=enabled(),w=input().window;expect(selectPracticeWindowState(state,w,false)).toBe('unavailable');expect(selectPracticeWindowState(state,{...w,status:'upcoming'},true)).toBe('unavailable');expect(selectPracticeWindowState(state,{...w,status:'ended'},true)).toBe('passed');expect(selectPracticeWindowState(confirmPractice(state,input()),w,true)).toBe('confirmed');
});
test('no arrays or empty objects accepted for writes under practice',()=>{
 for(const value of [{version:1,windows:{}},{version:1,unknown:[]},{version:1,unknown:{}}])expect(()=>assertScalarTree(value)).toThrow(PracticeError);
});
test('actual commands survive offline restart and lost response exactly',async()=>{
 const cloud=new SyntheticCloud(enabled(true) as unknown as Doc),a=make(cloud);await a.session.start();a.offline=true;const next=confirmPractice(a.value as unknown as TrackerState,input());a.session.change(next as unknown as Doc);await a.session.flush();await a.session.waitForLocal();expect(a.stored!.journal.pending).toHaveLength(1);const snapshot=a.stored;a.session.dispose();
 const b=make(cloud,snapshot);b.offline=true;await b.session.start();expect(b.value.practice).toEqual(next.practice);cloud.loseReply=true;b.offline=false;await b.session.flush();await b.session.flush();expect(b.value.practice).toEqual(next.practice);expect(b.value.logs).toEqual(next.logs);expect(b.stored!.journal.pending).toHaveLength(0);expect(cloud.writes).toBe(1);
 b.session.change(undoPractice(b.value as unknown as TrackerState,key,owner) as unknown as Doc);await b.session.flush();expect(cloud.data.practice).not.toHaveProperty('windows');
});
test('account-switch sessions retain owner-bound pending work',async()=>{
 const cloudA=new SyntheticCloud(enabled() as unknown as Doc),cloudB=new SyntheticCloud(initial() as unknown as Doc),a=make(cloudA);await a.session.start();a.offline=true;a.session.change(confirmPractice(a.value as unknown as TrackerState,input()) as unknown as Doc);await a.session.waitForLocal();const pending=a.stored;a.session.dispose();
 const b=make(cloudB);await b.session.start();expect(b.value.practice).toBeUndefined();expect(cloudB.writes).toBe(0);expect(()=>confirmPractice(b.value as unknown as TrackerState,{...input(),activeOwnerId:'synthetic-B'})).toThrow(PracticeError);
 const returned=make(cloudA,pending);await returned.session.start();expect(returned.value.practice).toHaveProperty('windows');expect(returned.stored!.journal.pending).toHaveLength(0);expect(cloudB.data.practice).toBeUndefined();
});
