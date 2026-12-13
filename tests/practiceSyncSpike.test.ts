import { clone, type Doc } from '../src/services/trackerProtocol';
import { SyntheticCloud,client,seed,key,date,minimalRecord,putRecord } from './practiceSyncFixtures';
const sessions:ReturnType<typeof client>[]=[];
const make=(remote:SyntheticCloud,initial?:Parameters<typeof client>[1])=>{const c=client(remote,initial);sessions.push(c);return c;};
afterEach(()=>sessions.splice(0).forEach(c=>c.session.dispose()));
const record=(d:Doc)=>((d.practice as Doc).windows as Doc|undefined)?.[key];
for(const reverse of [false,true]){
 const suffix=reverse?'B flushes first':'A flushes first';
 test('(a) identical minimal records merge cleanly: '+suffix,async()=>{
  const remote=new SyntheticCloud(),a=make(remote),b=make(remote);await Promise.all([a.session.start(),b.session.start()]);
  a.session.change(putRecord(a.value));b.session.change(putRecord(b.value));const order=reverse?[b,a]:[a,b];for(const c of order)await c.session.flush();await Promise.all([a.session.flush(),b.session.flush()]);
  for(const c of [a,b]){expect(c.status).toBe('idle');expect(c.stored!.journal.pending).toHaveLength(0);}expect(record(remote.data)).toEqual(minimalRecord());for(const c of [a,b])expect(record(c.value)).toEqual(minimalRecord());
 });
 test('(b) differing variantChoices conflict, both remain recoverable: '+suffix,async()=>{
  const remote=new SyntheticCloud(),a=make(remote),b=make(remote);await Promise.all([a.session.start(),b.session.start()]);
  const ar={...minimalRecord(),variantChoices:{'synthetic-conflict-group':'seen-me-item-0001'}},br={...minimalRecord(),variantChoices:{'synthetic-conflict-group':'seen-me-item-0002'}};
  a.session.change(putRecord(a.value,ar));b.session.change(putRecord(b.value,br));const [winner,loser]=reverse?[b,a]:[a,b];await winner.session.flush();await loser.session.flush();
  expect(record(remote.data)).toEqual(reverse?br:ar);expect(loser.status).toBe('error');expect(loser.error).toMatch(/Conflicting edit/);expect(loser.stored!.journal.pending).toHaveLength(1);expect(record(loser.stored!.value)).toEqual(reverse?ar:br);
 });
 test('(c) deletion versus unchanged merges cleanly: '+suffix,async()=>{
  const initial=putRecord(seed()),remote=new SyntheticCloud(initial),a=make(remote),b=make(remote);await Promise.all([a.session.start(),b.session.start()]);
  const next=clone(a.value);delete (next.practice as Doc).windows;a.session.change(next);b.session.change(clone(b.value));for(const c of reverse?[b,a]:[a,b])await c.session.flush();await b.session.flush();
  expect(record(remote.data)).toBeUndefined();expect(remote.data.practice).not.toHaveProperty('windows');for(const c of [a,b]){expect(c.status).toBe('idle');expect(record(c.value)).toBeUndefined();expect(c.stored!.journal.pending).toHaveLength(0);}
 });
 test('(d) identical done scalars merge cleanly: '+suffix,async()=>{
  const remote=new SyntheticCloud(),a=make(remote),b=make(remote);await Promise.all([a.session.start(),b.session.start()]);for(const c of [a,b]){const next=clone(c.value);next.logs={[date]:{'synthetic-intention':'done'}};c.session.change(next);}
  for(const c of reverse?[b,a]:[a,b])await c.session.flush();await Promise.all([a.session.flush(),b.session.flush()]);expect(remote.data.logs).toEqual({[date]:{'synthetic-intention':'done'}});expect([a.status,b.status]).toEqual(['idle','idle']);
 });
 test('(e) atomic record+log versus identical record only preserves both: '+suffix,async()=>{
  const remote=new SyntheticCloud(),a=make(remote),b=make(remote);await Promise.all([a.session.start(),b.session.start()]);const next=putRecord(a.value);next.logs={[date]:{'synthetic-intention':'done'}};a.session.change(next);b.session.change(putRecord(b.value));await a.session.waitForLocal();expect(a.stored!.journal.pending).toHaveLength(1);
  for(const c of reverse?[b,a]:[a,b])await c.session.flush();await Promise.all([a.session.flush(),b.session.flush()]);expect(remote.data.logs).toEqual({[date]:{'synthetic-intention':'done'}});expect([a.status,b.status]).toEqual(['idle','idle']);expect(record(remote.data)).toEqual(minimalRecord());
 });
}
test('(f) same mutation after lost response/restart is receipt-deduplicated',async()=>{
 const remote=new SyntheticCloud(),a=make(remote);await a.session.start();remote.loseReply=true;a.session.change(putRecord(a.value));await a.session.flush();expect(a.status).toBe('offline');const id=a.stored!.journal.pending[0].id;expect(remote.receipts.has(id)).toBe(true);a.session.dispose();
 const restarted=make(remote,a.stored);await restarted.session.start();expect(restarted.status).toBe('idle');expect(restarted.stored!.journal.pending).toHaveLength(0);expect(remote.writes).toBe(1);expect(remote.revision).toBe(1);expect(remote.receipts.size).toBe(1);expect(record(restarted.value)).toEqual(minimalRecord());
});

for(const reverse of [false,true]) {
 for(const wroteLog of [false,true]) test('(a2) identical nested scalar links '+reverse+' '+wroteLog,async()=>{
  const cloud=new SyntheticCloud(),a=make(cloud),b=make(cloud);await Promise.all([a.session.start(),b.session.start()]);
  const payload={...minimalRecord(),link:{intentionId:'synthetic-intention',wroteLog}};
  for(const c of [a,b])c.session.change(putRecord(c.value,payload));for(const c of reverse?[b,a]:[a,b])await c.session.flush();await a.session.flush();await b.session.flush();expect(record(cloud.data)).toEqual(payload);expect([a.status,b.status]).toEqual(['idle','idle']);
 });
 test('(a2) differing wroteLog conflicts '+reverse,async()=>{
  const cloud=new SyntheticCloud(),a=make(cloud),b=make(cloud);await Promise.all([a.session.start(),b.session.start()]);
  a.session.change(putRecord(a.value,{...minimalRecord(),link:{intentionId:'synthetic-intention',wroteLog:false}}));b.session.change(putRecord(b.value,{...minimalRecord(),link:{intentionId:'synthetic-intention',wroteLog:true}}));
  const [winner,loser]=reverse?[b,a]:[a,b];await winner.session.flush();await loser.session.flush();expect(loser.status).toBe('error');expect(loser.stored!.journal.pending).toHaveLength(1);expect((record(cloud.data) as Doc).link).toEqual({intentionId:'synthetic-intention',wroteLog:reverse});
 });
 test('(g/h) non-default preferences and reset roundtrip '+reverse,async()=>{
  const cloud=new SyntheticCloud(),a=make(cloud),b=make(cloud);await Promise.all([a.session.start(),b.session.start()]);
  const prefs={morning:{enabled:true,linkedIntentionId:'synthetic-intention'},evening:{linkedIntentionId:'synthetic-intention'}};
  for(const c of [a,b]){const next=clone(c.value);(next.practice as Doc).preferences=prefs;c.session.change(next);}for(const c of reverse?[b,a]:[a,b])await c.session.flush();await a.session.flush();await b.session.flush();expect((cloud.data.practice as Doc).preferences).toEqual(prefs);
  const next=clone(a.value);delete (next.practice as Doc).preferences;a.session.change(next);await a.session.flush();await b.session.flush();expect(cloud.data.practice).toEqual({version:1});expect(b.value.practice).toEqual({version:1});
 });
}
test('information only: nonempty arrays under practice roundtrip atomically',async()=>{
 const cloud=new SyntheticCloud(),a=make(cloud);await a.session.start();const next=clone(a.value);(next.practice as Doc).syntheticArray=['one','two'];a.session.change(next);await a.session.flush();expect((cloud.data.practice as Doc).syntheticArray).toEqual(['one','two']);
});
// CHARACTERIZATION: these five former failure cases intentionally assert the observed
// B01 limitation, not desired preservation. Empty containers are not synchronised by
// the existing protocol. Production protocol is unchanged; new practice writes forbid them.
for(const scenario of ['a-forward','a-reverse','e-forward','e-reverse','f-lost-reply'])test('CHARACTERIZATION empty container omission '+scenario,async()=>{
 const cloud=new SyntheticCloud(),a=make(cloud),b=make(cloud);await Promise.all([a.session.start(),b.session.start()]);const payload={...minimalRecord(),variantChoices:{}};
 a.session.change(putRecord(a.value,payload));if(scenario.startsWith('a')||scenario.startsWith('e'))b.session.change(putRecord(b.value,payload));if(scenario.startsWith('e')){const next=clone(a.value);next.logs={[date]:{'synthetic-intention':'done'}};a.session.change(next);}
 if(scenario==='f-lost-reply')cloud.loseReply=true;
 for(const c of scenario.endsWith('reverse')?[b,a]:[a,b])await c.session.flush();await a.session.flush();await b.session.flush();expect(record(cloud.data)).toEqual(minimalRecord());expect(record(cloud.data)).not.toEqual(payload);expect(record(cloud.data)).not.toHaveProperty('variantChoices');
});

for(const reverse of [false,true])test('(g) one non-default value exactly, then default removal '+reverse,async()=>{
 const cloud=new SyntheticCloud(),a=make(cloud),b=make(cloud);await Promise.all([a.session.start(),b.session.start()]);
 for(const c of [a,b]){const next=clone(c.value);(next.practice as Doc).preferences={quranResumeInCard:true};c.session.change(next);}for(const c of reverse?[b,a]:[a,b])await c.session.flush();await a.session.flush();await b.session.flush();expect(cloud.data.practice).toEqual({version:1,preferences:{quranResumeInCard:true}});
 const next=clone(a.value);delete (next.practice as Doc).preferences;a.session.change(next);await a.session.flush();await b.session.flush();expect(cloud.data.practice).toEqual({version:1});
});
test('information only: empty array is also retained by existing protocol',async()=>{
 const cloud=new SyntheticCloud(),a=make(cloud);await a.session.start();const next=clone(a.value);(next.practice as Doc).syntheticArray=[];a.session.change(next);await a.session.flush();expect(cloud.data.practice).toEqual({version:1,syntheticArray:[]});
});
