import { apply, changes, clone, mutationId, newJournal, validateJournal, SyncConflict, type Doc, type Journal, type Mutation } from './trackerProtocol';
import { assertNoteIdentities, assertNotePreservation, preserveBookmarkChange } from './trackerPreservation';
export type LocalSnapshot = { value: Doc; base: Doc; journal: Journal; legacyPending?: boolean };
export type CloudSnapshot = { data: Doc | null; revision: number };
export type WriteResult = { status: 'applied' | 'conflict'; data: Doc; revision: number; applied_ids: string[] };
export type SyncStatus = 'idle' | 'saving' | 'offline' | 'error';
export type SessionDependencies = {
  readLocal: () => Promise<LocalSnapshot | null>;
  writeLocal: (snapshot: LocalSnapshot) => Promise<void>;
  readCloud: (signal: AbortSignal) => Promise<CloudSnapshot>;
  writeCloud: (revision: number, ids: string[], data: Doc, signal: AbortSignal) => Promise<WriteResult>;
  onChange: (value: Doc, ready: boolean, status: SyncStatus, error?: string) => void;
};

// One instance belongs to one authentication generation. It never reads another
// account's React state or credentials, including after a delayed request resolves.
export class TrackerSession {
  private value: Doc;
  private base: Doc;
  private journal = newJournal();
  private active = true;
  private ready = false;
  private timer?: ReturnType<typeof setTimeout>;
  private writes = Promise.resolve();
  private flight?: Promise<void>;
  private abort = new AbortController();
  private status: SyncStatus = 'idle';
  private failure?: string;
  constructor(private readonly dependencies: SessionDependencies, initial: Doc) { this.value = clone(initial); this.base = clone(initial); }
  private emit() { if (this.active) this.dependencies.onChange(clone(this.value), this.ready, this.status, this.failure); }
  private snapshot(): LocalSnapshot { return { value: clone(this.value), base: clone(this.base), journal: clone(this.journal) }; }
  private persist() {
    const snapshot = this.snapshot();
    // Each immutable snapshot remains bound to its original account adapter.
    // Adapters serialize writes per owner. Register immediately so a newly
    // created session for the same owner can wait for every already-queued write.
    let write: Promise<void>;
    try { write = this.dependencies.writeLocal(snapshot); } catch (error) { write = Promise.reject(error); }
    this.writes = write;
    return write;
  }
  private fail(error: unknown) {
    if (!this.active) return;
    this.status = error instanceof TypeError ? 'offline' : 'error';
    this.failure = error instanceof Error ? error.message : 'Sync failed; local changes remain pending.'; this.emit();
  }
  async start() {
    try {
      const local = await this.dependencies.readLocal();
      if (!this.active) return;
      if (local) {
        validateJournal(local.journal);
        this.value = clone(local.value); this.base = clone(local.base ?? local.value); this.journal = clone(local.journal);
        if (local.legacyPending) this.journal.recoverySnapshot = clone(local.value);
      }
      this.ready = true; this.status = this.journal.pending.length ? 'saving' : 'idle'; this.emit();
      // The UI is hydrated from local storage before any network request finishes.
      await this.flush();
    } catch (error) { this.fail(error); }
  }
  change(next: Doc) {
    if (!this.active || !this.ready) throw new Error('Account is not ready for changes.');
    assertNoteIdentities(this.value.learnNotes); assertNoteIdentities(next.learnNotes);
    assertNotePreservation(this.value.learnNotes, next.learnNotes);
    next = preserveBookmarkChange(this.value, next) as Doc;
    const operations = changes(this.value, next);
    if (!operations.length) return;
    this.value = clone(next);
    this.journal = { ...this.journal, localVersion: this.journal.localVersion + 1, pending: [...this.journal.pending, { id: mutationId(), operations }] };
    this.status = 'saving'; this.failure = undefined; this.emit();
    void this.persist().catch(error => this.fail(error));
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => { void this.flush(); }, 650);
  }
  flush(): Promise<void> {
    if (!this.active || !this.ready) return Promise.resolve();
    if (this.flight) return this.flight;
    this.flight = this.run().catch(error => this.fail(error)).finally(() => { this.flight = undefined; });
    return this.flight;
  }
  private async run() {
    if (this.timer) clearTimeout(this.timer);
    await this.writes.catch(() => this.persist());
    if (!this.active) return;
    let remote = await this.dependencies.readCloud(this.abort.signal);
    if (!this.active) return;
    if (this.journal.recoverySnapshot && remote.data !== null) throw new SyncConflict('An older offline snapshot needs review before merging. It is preserved on this device; do not clear app storage.');
    let attempts = 0;
    while (this.active) {
      const bootstrap = remote.data === null;
      if (!this.journal.pending.length && !bootstrap) {
        this.value = clone(remote.data!); this.base = clone(remote.data!); this.status = 'idle'; this.failure = undefined;
        await this.persist(); this.emit(); return;
      }
      if (bootstrap && !this.journal.pending.length) this.journal.pending.push({ id: mutationId(), operations: [] });
      const sent: Mutation[] = clone(this.journal.pending.slice(0, 256));
      const ids = sent.map(m => m.id);
      // Save stable mutation IDs before submitting. Lost responses can be retried.
      this.status = 'saving'; this.emit(); await this.persist();
      if (!this.active) return;
      // Probe receipts first: a previous request may have committed but its reply
      // was lost. A read-only probe prevents conflict checks on already-applied ops.
      const probe = await this.dependencies.writeCloud(-1, ids, {}, this.abort.signal);
      if (!this.active) return;
      if (probe.applied_ids.length) {
        const acknowledged = new Set(probe.applied_ids);
        this.journal.pending = this.journal.pending.filter(m => !acknowledged.has(m.id));
        remote = { data: probe.data, revision: probe.revision };
        this.base = clone(probe.data); this.journal.localVersion++;
        await this.persist();
        // Keep the optimistic local view until all pending IDs are reconciled.
        // A later batch may itself already have committed; applying its old
        // operations for display now could resurrect a deleted/edited record.
        this.emit(); continue;
      }
      remote = { data: probe.data, revision: probe.revision };
      assertNoteIdentities(probe.data.learnNotes);
      // Probe represents a missing row as null through revision 0 + empty data;
      // retain the complete local seed for an actual first-row bootstrap.
      let candidate = bootstrap && remote.revision === 0 && Object.keys(probe.data).length === 0 ? clone(this.base) : clone(probe.data);
      for (const mutation of sent) candidate = apply(candidate, mutation.operations);
      candidate = preserveBookmarkChange(probe.data, candidate) as Doc;
      assertNoteIdentities(candidate.learnNotes);
      assertNotePreservation(probe.data.learnNotes, candidate.learnNotes);
      const result = await this.dependencies.writeCloud(remote.revision, ids, candidate, this.abort.signal);
      if (!this.active) return;
      remote = { data: result.data, revision: result.revision };
      if (result.applied_ids.length) {
        const acknowledged = new Set(result.applied_ids);
        this.journal.pending = this.journal.pending.filter(m => !acknowledged.has(m.id));
        delete this.journal.recoverySnapshot;
        this.base = clone(result.data); this.journal.localVersion++;
        await this.persist();
        this.emit(); attempts = 0;
      } else if (++attempts >= 8) throw new Error('Other devices are updating this account. Changes remain saved locally; retry when activity settles.');
    }
  }
  dispose() { this.active = false; this.abort.abort(); if (this.timer) clearTimeout(this.timer); }
  waitForLocal() { return this.writes; }
}
