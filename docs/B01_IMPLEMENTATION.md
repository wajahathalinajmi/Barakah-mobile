# B01 local implementation report

Date: 2026-10-25. Status: local implementation and automated validation complete;
**production acceptance and device validation pending**. No migration, deployment,
commit or B01 APK installation was performed.

## Changes

- Replace non-atomic read/merge/upsert with an owner-bound, revision-checked RPC
  contract and immutable, durable mutation journals.
- Merge named entities, saved-item membership and counter deltas. Preserve local
  work on genuine text/deletion conflicts instead of silently overwriting it.
- Deduplicate committed retries, including lost replies and recovered queues
  exceeding 256 mutations. Concurrent first taps create one dated record and retain
  both counts. New edits are not cleared by an older response.
- Load local state before network completion; serialize SQLite writes per owner;
  retain corrupted/ambiguous legacy caches for review; retry transient storage
  failures without sending non-durable changes to the server.
- Dispose account-specific controllers, bind request credentials to their owner,
  ignore late hydration/auth callbacks and wait for local persistence on sign-out.
- Use the same canonical TypeScript rules in native and generated browser code.
  Browser mutation keys are immutable and independent across tabs. Account changes
  hide old web UI and reload its closures; no old payload falls into anonymous storage.
- Display actionable sync failures using the existing Home sync-status area.
  Approved Home layout/palette, navigation, Islamic content and Quran renderer remain
  outside this change. Existing unrelated working-tree changes were preserved.

## Files

Active mobile project: `C:/Users/wasif/Downloads/Barakah-mobile`.

- `src/services/trackerProtocol.ts`: semantic edits, conflict rules, journal validation.
- `src/services/trackerSession.ts`: local-first controller, durable outbox, CAS/retry.
- `src/services/trackerCloud.ts`: owner-bound REST, deadlines, validated acknowledgments.
- `src/services/trackerRepository.ts`: native/shared-format and private metadata adapter.
- `src/services/localDatabase.ts`: serialized immutable owner cache writes.
- `src/services/supabase.ts`: reuse/export existing public client configuration.
- `src/state/AppProvider.tsx`: account lifecycle and action boundaries.
- `src/features/home/HomeScreen.tsx`: existing status area shows sync error detail.
- `scripts/build-web-sync.js`: generate/check website protocol from canonical source.
- `tests/{trackerSync,trackerCloud,localDatabase}.test.ts` and
  `tests/appProviderSync.test.tsx`: synthetic concurrency, durability and mounted auth tests.
- Retired unused `src/services/trackerPatch.ts` and its three obsolete array-replacement
  tests; current semantic protocol tests replace that unsafe contract.

Website repository:

- `tracker-sync.js` generated rules, controller and cloud adapter.
- `tracker-web-store.js` browser storage adapter.
- `auth.js`, `app.js`, `index.html`: auth generations, persistence, remote reconciliation.
- `supabase-schema.sql`: prevent setup from reopening legacy writes after cutover.
- `supabase/migrations/20261025_b01_atomic_tracker.sql`: proposed atomic writer/revision/receipts.
- `tests/tracker-sync.test.cjs`, `tests/tracker-auth.test.cjs`: browser regression checks.
- `tools/b01-db-tests/{package.json,pnpm-lock.yaml,migration.test.cjs}`: isolated PostgreSQL
  validation; PGlite is a tooling-only pinned dependency, not an app dependency.
- `docs/B01_MIGRATION.md`, this report, `docs/BARAKAH_ROADMAP.md`: review/cutover status.

## Final automated validation

All commands below passed against the current implementation:

| Check | Result |
| --- | --- |
| Mobile TypeScript `tsc --noEmit` | Pass |
| Mobile Jest `--runInBand` | 96 tests, 16 suites passed |
| Website `node --test tests/*.test.cjs` | 29 passed |
| Isolated SQL `node --test tools/b01-db-tests/migration.test.cjs` | 12 passed |
| Generated sync `build-web-sync.js <website/tracker-sync.js> --check` | Matches canonical TypeScript |
| Node syntax checks for auth/app/generated sync/browser store | Pass |

The native test total changes from the earlier 98 because three obsolete patch
tests were retired and one corrupt-journal regression was added. Tests use fixtures;
no real user records were erased or used for destructive validation.

## Limits / decisions before release

Read `B01_MIGRATION.md` before activation. The user has no staging Supabase project;
local PostgreSQL role fixtures are not actual Supabase JWT validation. Multi-connection
PostgreSQL contention, deployed grants, real two-account integration, and B01 Android
restart/offline/device behavior remain unverified. No pixel-level result is claimed.

The server RPC is not active in production. New clients intentionally retain pending
edits rather than falling back to blind writes. Do not distribute them yet.

Conflicting edits and old pending snapshots are retained but require explicit review;
there is no automatic recovery editor/export flow in this slice. Large queues/documents
and receipt retention need production-scale measurements. Local SQLite/browser storage
remains device storage, not newly encrypted storage. Realtime cross-tab UI is not provided.

Next: review the concrete migration/backup/old-client cutover, then obtain explicit
approval before changing the database or distributing clients. After server activation,
validate with synthetic accounts and a connected device before marking B01 complete.
