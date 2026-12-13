# Practice Card Phase 3 — Spike acceptance report

Status: PARTIAL — STOP CONDITION TRIGGERED. Part C was not started.

## Scope and status

- Part 0: complete. Timing basis is now `provider` or `maghrib-proxy`; morning uses `provider`. The timing review export includes the requested Asr-school question with blank reviewer decisions.
- Part B: executed with the actual TrackerSession and trackerProtocol, using a synthetic in-memory cloud transport. The mandatory stop gate failed in scenario (a).
- Part C: not implemented. No records commands, preferences, selectors, root tracker typing, claims or revocations envelope were added.

## Spike matrix

Scenarios (a) through (e) were checked in both client flush orders.

| Scenario | Result | Evidence |
|---|---|---|
| (a) Identical minimal records | DATA LOST — structural field | Both clients become idle and clear acknowledged pending mutations, but `variantChoices: {}` is absent remotely. Exact round-trip assertions fail in both orders. STOP triggered. |
| (b) Different variant choices | CONFLICT | First write succeeds; incompatible competing choices produce a recoverable conflict, preserving the losing local value and pending mutation. Synthetic grouping is test-only, not a content-review decision. |
| (c) Delete versus unchanged | MERGED CLEANLY | Deletion survives convergence in both orders; unchanged client does not resurrect the record. |
| (d) Identical done log | MERGED CLEANLY | Identical scalar intention completion converges in both orders. |
| (e) Record + log versus record only | DATA LOST — structural field | Done log survives and clients become idle; empty variantChoices disappears in both orders. |
| (f) Lost-response retry | DEDUPLICATED, PAYLOAD FAIL | Exactly one committed write, revision increment and receipt; retry clears acknowledged pending work. Empty variantChoices still disappears. |
| Unknown practice namespace | PASS | Actual normalizeTrackerState and toSharedTrackerState retain unknown nested data exactly. |
| Unsupported practice.version 99 | PASS | Direct normalization/conversion preserves the namespace unchanged. This does not establish write support for that version. |

## Root cause

`src/services/trackerProtocol.ts`, exported `changes()`, recursively expands newly introduced objects into leaf operations, except the existing explicit quran.progress/profile.location atomic paths. For a new empty object there are no leaves and therefore no operation. Consequently a required `variantChoices: {}` property is omitted after synchronization. This is a structural contract failure, not evidence that a non-empty selected variant was silently lost in these tests.

No protocol internals were modified. No absent-to-empty compatibility rule was silently introduced.

## Prayer input contract

`src/services/prayerTimes.ts::fetchPrayerTimes()` validates required timings with a pattern accepting HH:mm followed by whitespace and annotations, and returns `payload.data.timings` unchanged. An annotated value such as synthetic `05:00 (IST)` is therefore possible at this boundary. There is no normalization there.

`src/features/home/HomePrayerSection.tsx` and `homePresentation.ts` trim display strings with slice(0,5); this is not normalization of the returned schedule. The new mocked-fetch test demonstrates that the returned annotated schedule is rejected by the deliberately strict practice window evaluator. No network was used and evaluator parsing was not loosened. A reviewed Phase 4 adapter remains necessary.

## Files changed in this phase

- src/features/practice/windows.ts — timingBasis contract rename.
- tests/practiceWindows.test.ts — renamed expectations.
- scripts/practice/export-timing-review.cjs — exact requested question (e).
- docs/practice-review/timing-review.md — regenerated, blank decisions retained.

Created:

- tests/practiceSyncFixtures.ts — real-session fixtures and synthetic transport.
- tests/practiceSyncSpike.test.ts — eleven synchronization probes.
- tests/practiceNamespaceSpike.test.ts — two conversion/preservation checks.
- tests/practicePrayerInputContract.test.ts — annotated service-input gap.
- tests/practiceAsrReviewQuestion.test.ts — exact review question and blank columns.
- docs/PRACTICE_CARD_PHASE3_SPIKE_REPORT.md — this report.

## Validation

- TypeScript: `node node_modules/typescript/bin/tsc --noEmit` — PASS, exit 0.
- Final focused run: 15 tests, 10 passed, 5 failed; 4 suites, 3 passed, 1 failed. All five failures are exact-record round-trip assertions in (a), (e) and (f).
- Full native suite, run ONCE: 549 tests, 544 passed, 5 failed; 60 suites, 59 passed, 1 failed; reported duration 39.754 seconds. No snapshots. Failures are the same five spike assertions. This full run preceded diagnostic assertion reordering only; no assertions were removed and no application code changed afterward.
- `node scripts/practice/export-review.cjs --check` — PASS.
- `node scripts/practice/export-timing-review.cjs --check` — PASS.
- Failing assertions remain intact. Existing regressions outside the new spike suite passed in this run.

Sanitized Jest result files are in the local temporary directory as barakah-phase3-focused-results.json and barakah-phase3-full-results.json. Tests invoke the repository dependencies directly with Node and --runInBand.

## Verified versus unverified

Verified: real protocol operation generation/rebase/session lifecycle against a synthetic revision-and-receipt transport; normalization/conversion behavior; strict evaluator behavior on mocked service output; local automated regressions.

Not verified or claimed: hosted Supabase, real network interruption, independent database concurrency, device runtime, visual behavior, or persistence commands that Part C would introduce. None was required or attempted here.

No UI, Home, Learn, Quran, Rewards, Journey rules, B01/B02 implementation, database, dependencies, production configuration or assets/data content was modified. No builds, installations, migrations, deployments, network or device work was performed.

## Decision required before continuing

Choose an explicitly approved path, then rerun the spike before starting Part C:

1. Amend the new practice record contract to use a representation that survives the existing protocol, for example explicit null for no choices, subject to typed validation and round-trip tests. This changes the approved contract and cannot be assumed.
2. Separately authorize a narrowly reviewed B01 empty-container preservation correction, with compatibility, concurrent edit, retry and deletion tests. Protocol edits are currently prohibited.
3. Explicitly approve absent/empty equivalence at the practice compatibility boundary. This would require a documented schema/normalization decision and would not constitute exact preservation of the original wire payload.

The smallest isolated candidate is an approved new-feature representation amendment rather than an unapproved change to the shared synchronization protocol. No option has been implemented. Part C and Phase 4 remain blocked pending the user's decision; Phase 3 is not accepted as complete.
