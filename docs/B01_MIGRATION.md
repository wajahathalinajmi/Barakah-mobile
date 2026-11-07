# B01: account-scoped tracker sync — review before activation

Status: implemented locally, **not deployed or applied**. The owner has no separate
Supabase staging project and authorized local validation only (2026-10-25).

## Why this change is needed

The old clients read/merge/upsert a whole JSON document without a server-side
compare-and-swap. Concurrent additions or counter taps can be overwritten. A late
native flush could also read mutable state after an account switch. Clearing all
pending work after an older response could discard newer edits.

B01 keeps the existing `user_tracker_data` JSON document and authentication.
Home design, religious content, navigation and native Quran shaping are unchanged.

## Proposed database migration

File: `supabase/migrations/20261025_b01_atomic_tracker.sql`.

- Add `user_tracker_data.revision bigint not null default 0`; preserve existing JSON.
- Add a revision/update-time trigger for changes to existing rows.
- Add `user_tracker_mutations(user_id, mutation_id, applied_at)` receipts. This is
  retry metadata, not a duplicate tracker or journal table. Owner deletion cascades.
- Add owner-bound `apply_tracker_mutation(expected_revision, mutation_ids, data)`.
  It obtains the owner exclusively from `auth.uid()`, locks the owner's row, checks
  receipts/revision and writes JSON plus receipts in one transaction.
- Revision `-1` probes receipts without creating a missing row. Batches contain
  1–256 unique UUIDs. Known IDs return current data without a partial replay.
- The function uses SECURITY DEFINER with an empty search path. PUBLIC/anonymous
  execution is revoked; authenticated users receive execution only. Client access
  to receipts is revoked. Tracker reads remain owner-scoped through existing RLS.
- Revoke direct authenticated INSERT/UPDATE/DELETE on the tracker table. Existing
  owner policies remain, but legacy blind writers must no longer bypass the RPC.
- Bootstrap setup grants are conditional so rerunning `supabase-schema.sql` after
  migration does not accidentally restore legacy write privileges.

No JSON backfill is required. Do not delete rows, rewrite user documents, prune
receipts, or clear local application storage. Receipts currently have no expiry;
retention/storage growth needs a measured recovery-window policy before pruning.
Local SQLite schema remains unchanged; protocol-2 journal/base metadata is stored
inside the existing private cache JSON and stripped from cloud payloads.

## Client contract and compatibility

Canonical TypeScript lives in the active mobile project under `src/services/`:
`trackerProtocol.ts`, `trackerSession.ts`, `trackerCloud.ts`. The mobile
`scripts/build-web-sync.js` generates website `tracker-sync.js`; do not hand-edit
the generated protocol. `tracker-web-store.js` contains browser storage only.

Named record changes use stable IDs; daily counter identity includes its date.
Counters use deltas; bookmarks/saved items use membership changes. Independent
records/fields merge. Conflicting edits or deletion of a remotely modified record
stop with local work retained instead of choosing a silent winner. Coherent
Quran progress/location objects remain conflict-checked units.

Each edit has an immutable mutation ID saved before network submission. Only
acknowledged IDs are removed. Receipt probes prevent lost-response retries from
double-counting. Native cache writes serialize per owner. Browser tabs use separate
immutable mutation keys so a stale tab cannot replace another tab's outbox.
Account generations dispose old controllers, abort requests, reject stale callbacks
and bind payloads to the original owner's bearer token.

Legacy JSON formats/bookmarks are preserved through existing normalization.
Legacy pending snapshots lack a reliable edit base: when a remote row exists,
automatic sync pauses for review and retains the local snapshot. A missing remote
row can bootstrap from the complete local cache. **No automatic conflict-resolution
or recovery editor is included.** Recovery requires preserving/exporting the cache
and explicitly reconciling it; do not clear app/site data to dismiss the warning.

An absent RPC never falls back to blind upsert. New clients can read an old schema,
but edits remain pending locally until activation. Do not distribute this build yet.
Browser tabs can temporarily display a stale cache while another tab is offline;
all mutation keys remain retained for reconciliation. This is not a realtime channel.

## Required activation procedure — separate explicit approval

1. Inspect actual deployed schema, grants, policies, functions and clients; compare
   with this proposal. Local fixtures do not establish production configuration.
2. Back up tracker data, schema/grants/policies and Auth ownership mappings securely;
   prove restoration in isolation. Do not put user exports or credentials in Git.
3. Prefer an isolated real Supabase environment with two synthetic Auth accounts.
   Test JWT expiry, cross-account reads/writes, anonymous access, actual PostgREST
   RPC signatures/schema cache, transaction contention and reconnect/kill/relaunch.
4. Agree maintenance and old-client handling. Older installed Android versions and
   cached web pages will receive write failures after revocation. They cannot remain
   active writers safely. Preserve/export any unsynced old-client work before cutover;
   old website versions do not have the new durable authenticated outbox.
5. Obtain explicit approval for the migration, maintenance window and client release.
   Pause writes, capture final backup and apply the reviewed migration transaction.
6. Validate grants/RLS/RPC with synthetic accounts, then release matched web/native
   clients and refresh cached web clients. Check pending acknowledgments and counts
   before resuming normal use. Do not use real user records for destructive tests.

No downtime duration is asserted: the revision column/trigger and receipt setup
require database locks. Measure against representative data first. Cutting over
without coordinating old writers risks user-visible save failures.

## Rollback and recovery

Keep revisions, receipts, JSON and client outboxes intact. If validation fails, keep
writes paused, retain the backup, and fix forward or restore a verified snapshot
under an approved recovery plan. Releasing an old blind writer or simply restoring
direct DML grants reintroduces data loss and is **not** a safe default rollback.
Do not drop receipts while offline clients can retry old mutations. Explain and
approve any restore's impact on edits made after the backup before applying it.

## Validation and remaining release gates

Local tooling in `tools/b01-db-tests/` uses pinned PGlite 0.5.11 as an isolated
PostgreSQL engine. Fixtures emulate Auth users/roles/`auth.uid()`. Tests cover RLS,
anonymous denial, DML rejection, owner-scoped RPC, stale revisions, duplicate and
mixed retries, rerunning setup, missing-row bootstrap, JSON preservation and an
actual canonical-client lost-response recovery against SQL.

PGlite uses one connection. These tests do **not** prove multi-connection PostgreSQL
contention, deployed Supabase JWT/Auth configuration or production privileges.
Native tests additionally cover local write ordering, mounted auth transitions,
delayed credentials, request timeouts and semantic concurrent-client merges.
Web tests cover account teardown, immutable multi-tab storage and quota failures.
No B01 APK has been built/installed; runtime, restart and live two-account tests
remain release gates after the server contract is available. No production data,
deployment, signing identity or approved visual reference was changed.
