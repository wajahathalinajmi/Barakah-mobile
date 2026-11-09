# Practice Card Phase 3 — amended acceptance

Status: COMPLETE within the approved pure-module/local-test scope. Awaiting approval for Phase 4.

This report supersedes the failed acceptance gate in PRACTICE_CARD_PHASE3_SPIKE_REPORT.md. That historical report and the known B01 empty-object limitation remain valid; the approved practice representation now avoids it. Branch HEAD identifies codex/practice-card-20261109. No commit or push was performed.

## Status by part

- Part 1: PASS. Amended spike executed before Part 2, using actual TrackerSession and trackerProtocol with synthetic local storage/cloud transport. Initial gate run: 27/27 tests passed (two suites).
- Part 2: PASS. Pure records, preferences, selectors, optional opaque root typing and command tests implemented. No UI or persistence wiring.
- Part 3: PASS. Explicit provider syntax adapter added; evaluator remains strict and unchanged in this iteration.
- Validation: PASS. TypeScript, focused tests, full suite once and both export --check scripts passed.

## Amended spike matrix

Both client flush orders are tested where applicable.

| Scenario | Actual result |
|---|---|
| (a) Identical scalar-only records | Clean convergence; exact remote and client round-trip equality |
| (a2) Identical link with wroteLog false | Clean convergence |
| (a2) Identical link with wroteLog true | Clean convergence |
| (a2) Differing wroteLog | Recoverable conflict; losing pending change retained |
| (b) Different synthetic variant choices | Recoverable conflict; retained as a test of protocol behavior only; no variantChoices in current record contract |
| (c) Last-record deletion versus unchanged | Clean convergence; windows absent, no resurrection or empty container required |
| (d) Identical done scalar | Clean convergence |
| (e) Atomic record+log versus record only | Both survive, exact record equality |
| (f) Lost response/restart | One commit/revision/receipt, exact payload and cleared acknowledged queue |
| (g) One non-default preference | Exact round-trip; reset removes keys, leaves version only |
| (h) Two windows linked to same habit | Exact preference round-trip; command tests verify shared-log semantics |
| Nonempty array (information only) | Preserved by existing protocol |
| Empty array (information only) | Preserved by existing protocol |
| Unknown/future namespace conversion | Preserved unchanged by actual normalizer/shared conversion |

The five former failing cases remain as explicitly named CHARACTERIZATION tests. They assert the observed empty-object omission, rather than pretending it was fixed. No failing test was silently deleted. Arrays are forbidden in current practice writes despite the informational protocol result.

## Contract and commands

`records.ts` defines PracticeRecord, PracticeNamespace, PracticePreferences, typed PracticeError codes, confirmPractice and undoPractice. The root tracker field is optional unknown JSON so future versions can be retained without casting them into the current contract.

Stored records contain only localDate, windowId, windowDefinitionVersion, contentVersion, scope='collection' and optional scalar link. No variantChoices, arrays, timestamps, instants, timingBasis, percentages or counts snapshots are stored.

Confirmation is explicit. It checks matching nonempty owner contexts, supported version, actual manifest reviews through resolveCoreWindowEligibility, current content version, enabled preference, and an active window recomputed by evaluateWindows from caller-supplied schedule/time. A caller-forged window end/status is rejected. No ambient clock, fetch, database or counting side effect exists.

Linked confirmation returns a single state containing both record and done log. An already-done intention sets wroteLog=false without rewriting logs. A deleted/missing linked habit resolves as unlinked. Undo removes only the record, prunes an empty windows container, and retains intention logs. Repeated confirm/undo is idempotent.

Preferences store only non-default known values. resolvePracticePreferences applies disabled/core/unlinked/Quran-resume-off defaults from absence. Setters remove default keys and empty known preference containers. Reset removes preferences without touching windows. Unknown namespace versions are read as unavailable/disabled and rejected for every write, preserving the original state.

All outgoing practice payloads pass a scalar-tree guard rejecting arrays, empty objects, null/undefined, invalid primitives and nonfinite numbers. Existing malformed/unknown values are not silently repaired: an incompatible write is rejected with a typed error. Unknown supported-version scalar fields are retained. Future-version arrays remain opaque and untouched, not rewritten by these commands.

The owner check is a pure caller-context guard, not a new authentication/security layer. Phase 4 must supply the actual authenticated owner and owner-bound state/session; server authorization remains B01/RLS. No owner UUID is added to shared practice JSON.

Selector states: unavailable for ineligible/unsupported/upcoming contexts or malformed records; confirmed only from a valid explicit record; passed for ended without a record; not-started for active without a record. No inference of Salah, practice completion, progress score or faith occurs.

## Provider adapter

normalizeProviderTimings accepts plain HH:mm or HH:mm followed by optional spaces/tabs and one nonempty parenthesised annotation. Hours/minutes must already be valid. Leading whitespace, bare suffixes, trailing whitespace, multiple/nested annotations, newlines and malformed values are not repaired. Invalid/missing anchors are absent; invalid/empty root input gives null. No time is inferred. A missing Sunset with valid Maghrib is passed through, leaving evaluateWindows to flag maghrib-proxy.

The existing fetchPrayerTimes service still returns provider strings unchanged. The earlier mocked service test now demonstrates strict evaluation failing on raw annotations and succeeding only after the explicit adapter. Production callers are not wired to this new adapter in Phase 3.

## Files created/changed in this amended iteration

Created:
- src/features/practice/records.ts
- src/features/practice/preferences.ts
- src/features/practice/selectors.ts
- src/features/practice/normalizeProviderTimings.ts
- tests/practiceRecords.test.ts
- tests/practiceProviderTimings.test.ts
- docs/PRACTICE_CARD_PHASE3_ACCEPTANCE.md

Changed:
- src/types/tracker.ts — optional opaque practice root typing only; no normalization logic changes.
- tests/practiceSyncFixtures.ts — scalar record and absent default containers.
- tests/practiceSyncSpike.test.ts — amended matrix and explicit historical characterizations.
- tests/practicePrayerInputContract.test.ts — adapter closes the demonstrated input gap.

Previous Part 0 contract/timing-review changes stand unchanged.

## Exact validation

Node executable: C:/Users/wasif/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe

Commands (from the mobile repository):

    node node_modules/typescript/bin/tsc --noEmit
    node node_modules/jest/bin/jest.js --runInBand --runTestsByPath tests/practiceRecords.test.ts tests/practiceProviderTimings.test.ts tests/practicePrayerInputContract.test.ts tests/practiceSyncSpike.test.ts tests/practiceNamespaceSpike.test.ts --json --outputFile=C:/Users/wasif/AppData/Local/Temp/barakah-phase3-amended-focused.json
    node node_modules/jest/bin/jest.js --runInBand --json --outputFile=C:/Users/wasif/AppData/Local/Temp/barakah-phase3-amended-full.json
    node scripts/practice/export-review.cjs --check
    node scripts/practice/export-timing-review.cjs --check

Results:
- TypeScript: PASS, exit 0. Initial test-only readonly typing errors were corrected before final validation.
- Final focused run: 70 tests / 5 suites passed, zero failures, 2.997 seconds.
- Full native suite ONCE: 605 tests / 62 suites passed, zero failures, 13.26 seconds; no snapshots.
- Content-review export check: PASS, 34 items, source unchanged.
- Timing-review export check: PASS, two draft core definitions.
- Content locks and earlier B01/B02 regressions passed as part of the full native suite.

An earlier focused run passed 67 tests before the final three informational/preference probes were added. It is not the acceptance count.

## Verification limits and scope

Verified locally: real protocol/session operations, convergence/conflicts/retries against synthetic transport, immutable pure commands, defaults/reset, owner-context rejection, session separation/offline restart, unsupported-version preservation, adapter syntax and synthetic end-to-end window evaluation.

Not verified or claimed: hosted Supabase, physical devices, SQLite runtime, rendered UI, actual account login, network or independent database concurrency. Those are intentionally outside this phase. Synthetic session account-isolation tests do not substitute for hosted authorization tests.

No changes to trackerProtocol, TrackerSession, B01/B02 internals, SQL/RPC, Journey rules, Home/Learn, Quran, Rewards, source content, dependencies or production configuration. No network/build/install/deploy/migration/device operations. Git diff/status commands failed locally with 'must be run in a work tree' even with explicit paths; the file list above records the exact edits performed, not a claimed successful Git diff audit. The branch was independently read from .git/HEAD.

No unapproved workaround was needed. Options 2 and 3 were not used. No religious approvals, grades, timings, citations, reviewers or variant groups were invented.

## Open questions / next gate

- All actual content and timing review statuses remain draft, variants unresolved; production eligibility remains denied.
- Phase 4 must bind owner context, user actions, schedule adapter and availability to existing account-safe state without auto-confirming from counters or clocks.
- Variant choices and selected item subsets require later reviewed/versioned representation; not implemented here.
- No new product decision is required to complete this phase. Stop here and wait for 'approve phase 4'.
