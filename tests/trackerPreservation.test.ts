import { assertNoteIdentities, assertNotePreservation, normalizeNotes, noteIdentityIssue, preservedBookmarks, sharedBookmarkQuran } from '../src/services/trackerPreservation';
import { normalizeTrackerState } from '../src/types/tracker';
import { toSharedTrackerState } from '../src/services/trackerRepository';
import { apply, changes, clone, newJournal, type Doc } from '../src/services/trackerProtocol';
import { TrackerSession, type LocalSnapshot, type SessionDependencies } from '../src/services/trackerSession';

const note = {id:'original-id',title:'Synthetic',body:'Synthetic',date:'2026-01-01',createdAt:'2026-01-02T00:05:00+14:00',updatedAt:'2026-10-26T12:00:00Z',tags:['test'],quran:{verse:'2:127'},future:{keep:1}};
const roundtrip = (input: unknown) => toSharedTrackerState(normalizeTrackerState(input));

describe('B01 preservation compatibility',()=>{
  it('retains exact note content, ID, original day and unknown metadata on repeated roundtrip',()=>{
    const input={learnNotes:[note],future:{keep:true},journey:{version:99,preferences:{enabled:false},dismissals:{x:1}}};
    const before=clone(input);const first=roundtrip(input),second=roundtrip(first);
    expect(second.learnNotes).toEqual([note]);expect(input).toEqual(before);
    expect(second.future).toEqual(input.future);expect(second.journey).toEqual(input.journey);
  });
  it.each(['Pacific/Kiritimati','America/Los_Angeles','Asia/Kolkata'])('derives source creation day without timezone drift: %s',zone=>{
    const previous=process.env.TZ;process.env.TZ=zone;
    try{expect(normalizeNotes([{...note,date:undefined}])[0].date).toBeUndefined();
      const {date:_,...missing}=note;expect(normalizeNotes([missing])[0].date).toBe('2026-01-02');
      expect(normalizeNotes([note])[0].date).toBe('2026-01-01');
    }finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
  });
  it('retains invalid dates and does not manufacture dates from updates or today',()=>{
    const input=[{id:'a',date:'invalid',updatedAt:note.updatedAt},{id:'b',updatedAt:note.updatedAt}];
    expect(normalizeNotes(input)).toEqual(input);
  });
  it('missing IDs remain separate raw records with deterministic explicit recovery',()=>{
    const raw=[{body:'one',date:note.date},{body:'two',date:note.date}];
    const normalized=normalizeNotes(raw);expect(normalized).toEqual(raw);
    expect(normalizeNotes(normalized)).toEqual(raw);expect(()=>assertNoteIdentities(normalized)).toThrow(/explicit recovery/);
  });
  it('duplicate IDs retain both original records and require recovery, never deduplication',()=>{
    const raw=[note,{...note,body:'different'}];expect(normalizeNotes(raw)).toEqual(raw);
    expect(noteIdentityIssue(raw)).toMatch(/Duplicate/);expect(()=>assertNoteIdentities(raw)).toThrow(/Neither note/);
  });
  it('preserves ID-targeted deletion and detects concurrent metadata edits',()=>{
    const before={learnNotes:[note,{...note,id:'second'}]} as unknown as Doc;
    const after={learnNotes:[{...note,id:'second'}]} as unknown as Doc;
    expect(apply(before,changes(before,after))).toEqual(after);
    expect(()=>apply({learnNotes:[{...note,tags:['changed']},{...note,id:'second'}]} as Doc,changes(before,after))).toThrow(/before deletion/);
  });
  it('deduplicates active verse IDs while retaining every original object/unsupported variant',()=>{
    const object={surahId:2,ayah:127,surahName:'Synthetic',text:'Synthetic',tags:['x'],future:{keep:true}};
    const entries=['2:127',object,{...object,text:'Alternate'},'invalid',null,{unknown:1}];
    const shared=roundtrip({quran:{bookmarks:entries}});
    expect(shared.quran.bookmarks).toEqual(['2:127']);
    const archive=shared.quran.bookmarkArchive as {records:unknown[]};
    entries.slice(1).forEach(entry=>expect(archive.records).toContainEqual(entry));
    const native=normalizeTrackerState(shared);expect(native.quran.bookmarks[0]).toMatchObject({surahId:2,ayah:127,tags:['x'],future:{keep:true}});
    expect(roundtrip(shared)).toEqual(shared);
  });
  it('legacy strings remain active and unknown top-level/Quran data survives both directions',()=>{
    const shared=roundtrip({quran:{bookmarks:['2:127','3:5','2:127'],progress:{surahId:2,ayah:127,future:1},future:3},future:4});
    expect(shared.quran.bookmarks).toEqual(['2:127','3:5']);
    expect(roundtrip(shared)).toEqual(shared);expect(shared.quran.progress).toEqual({surahId:2,ayah:127,future:1});
  });
  it('removal does not resurrect from archive; metadata remains recoverable',()=>{
    const q=sharedBookmarkQuran({bookmarks:[{surahId:2,ayah:127,text:'Synthetic'}]});
    q.bookmarks=[];const after=sharedBookmarkQuran(q);
    expect(after.bookmarks).toEqual([]);expect(after.bookmarkArchive).toEqual(q.bookmarkArchive);
    expect(preservedBookmarks(after).objects).toEqual([]);
  });
  it('unsupported scalar shape is archived instead of discarded; future archive fails closed',()=>{
    expect(sharedBookmarkQuran({bookmarks:{legacy:'unknown'}})).toMatchObject({bookmarks:[],bookmarkArchive:{records:[{legacy:'unknown'}]}});
    const future={bookmarks:['2:127'],bookmarkArchive:{version:99,records:[]}};
    expect(()=>sharedBookmarkQuran(future)).toThrow(/archive version/);expect(future.bookmarkArchive.version).toBe(99);
  });
  it('ambiguous notes cannot be deleted through a session or silently bootstrapped',async()=>{
    const raw={learnNotes:[{body:'one'},{body:'two'}]} as Doc;let stored:LocalSnapshot|undefined;let error='';
    const writer=jest.fn<ReturnType<SessionDependencies['writeCloud']>,Parameters<SessionDependencies['writeCloud']>>(async()=>({status:'conflict',data:{},revision:0,applied_ids:[]}));
    const session=new TrackerSession({readLocal:async()=>({value:raw,base:raw,journal:newJournal()}),writeLocal:async v=>{stored=clone(v);},readCloud:async()=>({data:null,revision:0}),writeCloud:writer,onChange:(_v,_r,_s,e)=>{error=e||'';}},raw);
    // A receipt probe is safe but candidate submission must be blocked.
    writer.mockImplementation(async()=>({status:'conflict' as const,data:{},revision:0,applied_ids:[]}));
    try{await session.start();expect(error).toMatch(/explicit recovery/);expect(writer).toHaveBeenCalledTimes(1);
      expect(writer.mock.calls[0][0]).toBe(-1);expect(stored?.value).toEqual(raw);
      expect(()=>session.change({learnNotes:[]})).toThrow(/explicit recovery/);
    }finally{session.dispose();}
  });
  it('legacy object-list conversion uses existing CAS and archives raw variants atomically',()=>{
    const before={quran:{bookmarks:[{surahId:2,ayah:127,tags:['x']},'invalid']}} as Doc;
    const after={quran:{bookmarks:['2:127','3:5']}} as Doc;
    const operations=changes(before,after);const result=apply(before,operations);
    expect((result.quran as Doc).bookmarks).toEqual(['2:127','3:5']);
    expect(((result.quran as Doc).bookmarkArchive as Doc).records).toContainEqual({surahId:2,ayah:127,tags:['x']});
    expect(()=>apply({quran:{bookmarks:[{surahId:2,ayah:127,tags:['x']},'invalid','4:1']}},operations)).toThrow(/Conflicting edit/);
  });
  it('existing queued metadata/date loss is held without changing mutation IDs or operations',async()=>{
    for(const field of ['tags','date']) {
      const before={learnNotes:[note]} as unknown as Doc;const after=clone(before);
      const changed=(after.learnNotes as Doc[])[0];if(field==='tags')delete changed.tags;else changed.date='2026-10-26';
      const mutation={id:'00000000-0000-4000-8000-000000000099',operations:changes(before,after)};
      let stored:LocalSnapshot={value:after,base:before,journal:{protocol:2,localVersion:1,pending:[mutation]}};let error='';
      const writer=jest.fn<ReturnType<SessionDependencies['writeCloud']>,Parameters<SessionDependencies['writeCloud']>>(async()=>({status:'conflict',data:before,revision:1,applied_ids:[]}));
      const session=new TrackerSession({readLocal:async()=>stored,writeLocal:async s=>{stored=clone(s);},readCloud:async()=>({data:before,revision:1}),writeCloud:writer,onChange:(_v,_r,_s,e)=>{error=e||'';}},before);
      try{await session.start();expect(error).toMatch(/explicit recovery/);expect(writer).toHaveBeenCalledTimes(1);
        expect(stored.journal.pending).toEqual([mutation]);expect(stored.base).toEqual(before);
      }finally{session.dispose();}
    }
  });
  it('new title/body updates preserve metadata while explicit whole-note deletion remains supported',()=>{
    expect(()=>assertNotePreservation([note],[{...note,title:'new',body:'new'}])).not.toThrow();
    expect(()=>assertNotePreservation([note],[])).not.toThrow();
    expect(()=>assertNotePreservation([note],[{...note,quran:{}}])).toThrow(/metadata removal/);
  });
});
