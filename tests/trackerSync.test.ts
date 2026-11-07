import { apply, changes, clone, newJournal, SyncConflict, type Doc } from '../src/services/trackerProtocol';
import { TrackerSession, type LocalSnapshot, type WriteResult } from '../src/services/trackerSession';

const seed = (): Doc => ({ habits: [], tasbeeh: [{ id: 'counter', name: 'Fixture', count: 0 }], tasbeehHistory: [{ id: 'counter', date: '2026-10-25', name: 'Fixture', count: 0 }], adhkarCounts: {}, learnNotes: [], quran: { bookmarks: [] }, savedDuas: [] });
function deferred<T>() { let resolve!: (v: T) => void; const promise = new Promise<T>(r => { resolve = r; }); return { promise, resolve }; }
class Cloud {
  data: Doc | null = seed(); revision = 0; receipts = new Set<string>(); writes = 0; loseReply = false;
  gate?: ReturnType<typeof deferred<void>>; entered?: ReturnType<typeof deferred<void>>;
  read = async () => ({ data: clone(this.data), revision: this.revision });
  write = async (revision: number, ids: string[], data: Doc): Promise<WriteResult> => {
    if (revision >= 0 && this.gate) { this.entered!.resolve(); await this.gate.promise; this.gate = undefined; }
    const done = ids.filter(id => this.receipts.has(id));
    if (revision < 0 || done.length || revision !== this.revision) return { status: 'conflict', data: clone(this.data ?? {}), revision: this.revision, applied_ids: done };
    this.data = clone(data); this.revision++; this.writes++; ids.forEach(id => this.receipts.add(id));
    if (this.loseReply) { this.loseReply = false; throw new TypeError('Reply lost after commit'); }
    return { status: 'applied', data: clone(this.data), revision: this.revision, applied_ids: ids };
  };
}
const sessions: TrackerSession[] = [];
function client(cloud: Cloud, initial?: LocalSnapshot) {
  let stored = initial; let visible: Doc = seed(); let ready = false; let status = ''; let error = '';
  const writes: LocalSnapshot[] = []; let failStore = false;
  const session = new TrackerSession({ readLocal: async () => stored ?? null,
    writeLocal: async snapshot => { if (failStore) throw new Error('Disk unavailable'); stored = clone(snapshot); writes.push(clone(snapshot)); },
    readCloud: cloud.read, writeCloud: cloud.write,
    onChange: (value, loaded, s, failure) => { visible = value; ready = loaded; status = s; error = failure ?? ''; },
  }, seed());
  sessions.push(session);
  return { session, writes, get stored() { return stored; }, get value() { return visible; }, get ready() { return ready; }, get status() { return status; }, get error() { return error; }, set failStore(v: boolean) { failStore = v; } };
}
function increment(value: Doc) { const next = clone(value); (next.tasbeehHistory as Doc[])[0].count = Number((next.tasbeehHistory as Doc[])[0].count) + 1; return next; }
afterEach(() => { sessions.splice(0).forEach(s => s.dispose()); });

describe('semantic changes', () => {
  it('merges independently added records instead of replacing arrays', () => {
    const a = seed(), b = seed(); (b.habits as Doc[]).push({ id: 'one', name: 'One' });
    const remote = seed(); (remote.habits as Doc[]).push({ id: 'two', name: 'Two' });
    expect((apply(remote, changes(a, b)).habits as Doc[]).map(x => x.id)).toEqual(['two', 'one']);
  });
  it('keeps another saved bookmark when one is removed', () => {
    const before = { quran: { bookmarks: ['2:255'] } }, after = { quran: { bookmarks: [] } };
    expect(apply({ quran: { bookmarks: ['2:255', '1:1'] } }, changes(before, after))).toEqual({ quran: { bookmarks: ['1:1'] } });
  });
  it('merges distinct note fields and retains conflicting text instead of overwriting', () => {
    const before = { learnNotes: [{ id: 'n', title: 'Before', body: 'Before' }] };
    const after = { learnNotes: [{ id: 'n', title: 'Local', body: 'Before' }] };
    expect(apply({ learnNotes: [{ body: 'Remote', id: 'n', title: 'Before' }] }, changes(before, after))).toEqual({ learnNotes: [{ body: 'Remote', id: 'n', title: 'Local' }] });
    expect(() => apply({ learnNotes: [{ id: 'n', title: 'Other', body: 'Before' }] }, changes(before, after))).toThrow(SyncConflict);
  });
  it('does not resurrect a deleted record or discard a new tap during deletion', () => {
    const before = seed(), next = increment(before); expect(() => apply({ ...seed(), tasbeehHistory: [] }, changes(before, next))).toThrow(SyncConflict);
    expect(() => apply(next, changes(before, { ...seed(), tasbeehHistory: [] }))).toThrow(SyncConflict);
  });
  it('increments date-specific adhkar even when the date did not exist', () => {
    const ops = changes({ adhkarCounts: {} }, { adhkarCounts: { day: { item: 1 } } });
    expect(apply({ adhkarCounts: { day: { item: 3, other: 7 } } }, ops)).toEqual({ adhkarCounts: { day: { item: 4, other: 7 } } });
  });
  it('rejects prototype paths', () => { expect(() => apply({}, [{ kind: 'field', path: ['__proto__', 'polluted'], value: true }])).toThrow(); expect(({} as { polluted?: boolean }).polluted).toBeUndefined(); });
});
describe('durable account sessions', () => {
  it('preserves concurrent taps through a CAS conflict', async () => {
    const cloud = new Cloud(), a = client(cloud), b = client(cloud); await Promise.all([a.session.start(), b.session.start()]);
    a.session.change(increment(a.value)); b.session.change(increment(b.value)); await Promise.all([a.session.flush(), b.session.flush()]);
    expect((cloud.data!.tasbeehHistory as Doc[])[0].count).toBe(2); expect(a.status).toBe('idle'); expect(b.status).toBe('idle');
  });
  it('deduplicates a committed mutation after lost reply and restart', async () => {
    const cloud = new Cloud(), a = client(cloud); await a.session.start(); cloud.loseReply = true;
    a.session.change(increment(a.value)); await a.session.flush(); expect(a.status).toBe('offline'); expect(a.stored!.journal.pending).toHaveLength(1);
    a.session.dispose(); const restarted = client(cloud, a.stored); await restarted.session.start();
    expect((cloud.data!.tasbeehHistory as Doc[])[0].count).toBe(1); expect(restarted.stored!.journal.pending).toHaveLength(0); expect(restarted.status).toBe('idle');
  });
  it('does not clear edits made while an older request is pending', async () => {
    const cloud = new Cloud(), a = client(cloud); await a.session.start();
    cloud.gate = deferred<void>(); cloud.entered = deferred<void>(); const gate = cloud.gate;
    a.session.change(increment(a.value)); const pending = a.session.flush(); await cloud.entered.promise;
    a.session.change(increment(a.value)); gate.resolve(); await pending;
    expect((cloud.data!.tasbeehHistory as Doc[])[0].count).toBe(2); expect(a.stored!.journal.pending).toHaveLength(0);
  });
  it('ignores old-account completion after disposal', async () => {
    const cloud = new Cloud(), a = client(cloud); await a.session.start(); cloud.gate = deferred<void>(); cloud.entered = deferred<void>(); const gate = cloud.gate;
    a.session.change(increment(a.value)); const pending = a.session.flush(); await cloud.entered.promise;
    const before = a.writes.length; a.session.dispose(); const bCloud = new Cloud(), b = client(bCloud); await b.session.start(); gate.resolve(); await pending;
    expect(a.writes).toHaveLength(before); expect((b.value.tasbeehHistory as Doc[])[0].count).toBe(0); expect(a.stored!.journal.pending).toHaveLength(1);
  });
  it('loads locally before a cloud request completes', async () => {
    const cloud = new Cloud(), gate = deferred<{ data: Doc; revision: number }>(); cloud.read = () => gate.promise;
    const local = { value: seed(), base: seed(), journal: newJournal() }, a = client(cloud, local);
    const loading = a.session.start(); await Promise.resolve(); await Promise.resolve(); expect(a.ready).toBe(true);
    gate.resolve({ data: seed(), revision: 0 }); await loading;
  });
  it('uploads the full cache when the cloud row is absent, without dropping untouched records', async () => {
    const cloud = new Cloud(); cloud.data = null; const value = seed(); (value.habits as Doc[]).push({ id: 'kept', name: 'Keep me' });
    const a = client(cloud, { value, base: clone(value), journal: newJournal() }); await a.session.start();
    expect(cloud.data!.habits).toEqual(value.habits); expect(cloud.writes).toBe(1);
  });
  it('does not submit cloud writes if local durability fails', async () => {
    const cloud = new Cloud(), a = client(cloud); await a.session.start(); a.failStore = true;
    a.session.change(increment(a.value)); await a.session.flush(); expect(cloud.writes).toBe(0); expect(a.status).toBe('error');
  });
  it('preserves an older ambiguous pending snapshot instead of blindly replacing cloud data', async () => {
    const cloud = new Cloud(); const a = client(cloud, { value: increment(seed()), base: seed(), journal: newJournal(), legacyPending: true });
    await a.session.start(); expect(a.status).toBe('error'); expect(a.error).toContain('older offline snapshot'); expect(cloud.writes).toBe(0); expect((a.value.tasbeehHistory as Doc[])[0].count).toBe(1);
  });
});

// Large recovered batches may contain already-committed IDs after the first 256.
it('probes every recovered batch before reapplying a later committed operation', async () => {
  const cloud = new Cloud(); cloud.data = { profile: { displayName: 'after' } };
  const journal = newJournal();
  for (let i = 0; i < 257; i++) {
    const id = `recovered-${i}`; cloud.receipts.add(id);
    journal.pending.push({ id, operations: [{ kind: 'field', path: ['profile','displayName'], before: 'before', value: 'after' }] });
  }
  const a = client(cloud, { value: clone(cloud.data), base: { profile: { displayName: 'before' } }, journal });
  await a.session.start(); expect(a.status).toBe('idle'); expect(a.stored!.journal.pending).toHaveLength(0); expect(cloud.writes).toBe(0);
});
it('retries durable storage after a transient local failure', async () => {
  const cloud = new Cloud(), a = client(cloud); await a.session.start(); a.failStore = true;
  a.session.change(increment(a.value)); await a.session.flush(); expect(cloud.writes).toBe(0);
  a.failStore = false; await a.session.flush(); expect(cloud.writes).toBe(1); expect(a.status).toBe('idle');
});

it('preserves two first taps that create the same daily record concurrently', () => {
  const before = { tasbeehHistory: [] };
  const next = { tasbeehHistory: [{ id: 'same', date: '2026-10-25', name: 'Fixture', count: 1 }] };
  const ops = changes(before, next);
  expect((apply(apply(before, ops), ops).tasbeehHistory as Doc[])[0].count).toBe(2);
});

it('does not overwrite or submit a corrupt local journal', async () => {
  const cloud = new Cloud(), journal = newJournal();
  journal.pending = [{ id: 'same', operations: [] }, { id: 'same', operations: [] }];
  const a = client(cloud, { value: seed(), base: seed(), journal }); await a.session.start();
  expect(a.ready).toBe(false); expect(a.status).toBe('error'); expect(a.writes).toHaveLength(0); expect(cloud.writes).toBe(0);
});

it('merges a Hijri preference through B01 without losing concurrent dated records or location',()=>{
 const base:Doc={profile:{location:{city:'Mumbai',country:'India',method:3}},logs:{'2026-10-25':{habit:'done'}}};
 const local=clone(base);(local.profile as Doc).hijriAdjustment=1;
 const remote=clone(base);(remote.logs as Doc)['2026-10-24']={habit:'done'};
 const merged=apply(remote,changes(base,local));expect((merged.profile as Doc).hijriAdjustment).toBe(1);expect((merged.profile as Doc).location).toEqual((base.profile as Doc).location);expect(merged.logs).toEqual(remote.logs);
});
