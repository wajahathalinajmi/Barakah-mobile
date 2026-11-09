# Practice card — Phase 2 acceptance

Status: COMPLETE for pure same-day core-window evaluation and timing-review eligibility only.
Date: 9 November 2026, Asia/Calcutta.
Branch: codex/practice-card-20261109. No commit/push performed.

## Created files

- src/features/practice/core-window-definitions.json — two static definitions, version1, collections morning/evening, Fajr->Sunrise and Asr->Sunset. All review values draft with blank reviewNote; no reviewer identities/dates. Both extended fields are exactly endpoint=unset, enabled=false.
- src/features/practice/windowDefinitions.ts — CoreWindowDefinition, CoreWindowId, AnchorName, deeply frozen coreWindowDefinitions, windowTimingReview. No evaluation/enable API for extended tiers.
- src/features/practice/windows.ts — WindowScheduleInput, WindowInstance, evaluateWindows(input, nowInstant). Uses existing prayerInstant/dateInZone for conversion; no time-zone arithmetic reimplementation.
- scripts/practice/export-timing-review.cjs — offline deterministic timing-review generator; --check reads/compares without writing.
- docs/practice-review/timing-review.md — draft app behavior only, no ruling, no decisions filled; required review questions and blank review fields.
- tests/practiceWindows.test.ts — synthetic boundaries/timezone/DST/validation/purity checks.
- tests/practiceWindowEligibility.test.ts — actual static-definition draft review denied in production.
- tests/practiceTimingReviewExport.test.ts — export parity and required questions/blank fields.
- docs/PRACTICE_CARD_PHASE2_ACCEPTANCE.md — this report.

Modified files:
- src/features/practice/eligibility.ts — additive resolveCoreWindowEligibility wrapper and input type. It derives timingReview from the actual static definition and overrides any structurally extra caller-supplied timingReview. Existing Phase1 resolvePracticeEligibility remains compatible.
- docs/PRACTICE_CARD_DESIGN.md — Phase2 decisions explicitly supersede historical fallback/midnight proposals. No later phase implemented.

No existing test files were modified. Protected source JSON, prayerTimes.ts, Home, Learn, Journey, B01/B02 internals, Quran, Rewards, app/dependency/config files remain unchanged.

## Implemented semantics

- Same requested provider-local calendar day only. Other days, invalid zone/date/instant/input return none. No yesterday/tomorrow anchors, midnight-crossing or bedtime logic.
- Returns valid same-day window instances in definition order, with upcoming / active / ended. Start inclusive, end exclusive. An ended instance is a timing status only, never a stored statement about a user's practice. Future UI must explicitly select eligible active instances; no UI exists in this phase.
- Morning validates Fajr < Sunrise < Dhuhr. Evening validates Dhuhr < Asr < selected Sunset/Maghrib < Isha. Together these enforce the chain with per-window dependencies. Missing/malformed/contradictory relevant values omit the affected window; an unrelated bad anchor does not remove a valid other window. Missing Dhuhr affects both.
- Strict HH:mm format, no trimming, suffix stripping, correcting or guessed times. The existing conversion helpers do all date/timezone conversion. Fixed numeric-offset timezone strings are rejected; recognized IANA identifiers/aliases including UTC are handled by the existing helper.
- Missing/malformed Sunset can use valid Maghrib, explicitly flagged maghrib-proxy; ordering must still hold. A syntactically valid but chronologically contradictory Sunset is NOT replaced by a more convenient Maghrib.
- A well-formed wall time whose prayerInstant conversion returns null (including DST gap/fold) omits that dependent window, even if a proxy might otherwise resolve. This conservatively honors the explicit null-result requirement rather than guessing. This interpretation is covered by synthetic tests and made visible in the review document.
- No clock-based fallback: no valid dependent schedule -> no instance. An existing valid provider time is never replaced with a fixed clock default.
- Each instance includes windowId, definitionVersion, localDate, timeZone, startInstant, endInstant, status, timingBasis and draft. These are ephemeral evaluation outputs, NOT shared practice records/persistence. No record schema is introduced, and the Phase1 amendment excluding timing fields from shared confirmations remains intact.
- All definitions are draft, so all current returned instances have draft=true. Production eligibility is denied by actual timing review even when other synthetic review inputs are approved and Journey is enabled. No real approval identity was created; synthetic metadata is clearly TEST-ONLY.
- Per the required two-value timingBasis enum, morning uses provider-sunset as its unproxied-provider label; morning does not consume Sunset and is not altered by an evening proxy. This naming constraint is documented, not a claim that morning depends on Sunset. A later enum rename would need explicit contract approval.

## Exact validation results

Commands used the installed Node runtime directly; equivalent from project root:

    node scripts/practice/export-timing-review.cjs
    node scripts/practice/export-timing-review.cjs --check
    node node_modules/typescript/bin/tsc --noEmit
    node node_modules/jest/bin/jest.js --runInBand --runTestsByPath tests/practiceWindows.test.ts tests/practiceWindowEligibility.test.ts tests/practiceTimingReviewExport.test.ts
    node node_modules/jest/bin/jest.js --runInBand

| Check | Result |
|---|---|
| Timing review generation | PASS; 2 draft core definitions |
| Timing review --check | PASS; deterministic current output |
| TypeScript | PASS, exit0 |
| New focused tests | 78/78 tests, 3/3 suites; 4.060 seconds |
| Full native Jest, run ONCE | 534/534 tests, 56/56 suites; 20.318 seconds; no snapshots |
| Protected tracked-file scope | PASS; git diff --name-only for assets/data, Home/Learn/Journey/services/state/app/Quran/Rewards/config/dependency paths empty |
| Branch | codex/practice-card-20261109 |

Boundary coverage: one second before start, exact start, one second before end, exact end for both windows in UTC, Asia/Kolkata (+05:30), America/New_York; independent explicit offset expectations. Both New York spring/fall DST transition days and unresolved gap/fold wall times tested. Additional tests cover missing/malformed inputs, flagged proxy, valid-Sunset precedence, contradictory chains, provider-local today versus UTC date, stale/historical/future dates, unknown timezone, invalid instant, frozen inputs/definitions, repeated deterministic results and no ambient clock/network/randomness dependency.

All schedule values in tests are labelled synthetic mechanics fixtures. No actual prayer calculations, provider responses or religious timing examples were generated/fetched in this phase. No current failing tests remain.

## Verified vs not verified / open questions

Verified: pure evaluation behavior against synthetic inputs; exact static core-only draft definitions; real timing-review flow into eligibility; export fidelity/questions; TypeScript and native regressions.
Not verified: religious acceptability of core anchors or proxy, calculation-method outputs in real locations, high-latitude conventions, rendered UI, live schedule integration, persistence/confirmation/linking/Undo, hosted database or device behavior. None is implied by unit-test success.

Review questions remain blank in timing-review.md: acceptable core defaults; proxy conditions; missing/high-latitude cases; whether app calculation-method Sunrise/Asr/Sunset values may be accepted as-is. User approval of this engineering phase is not a scholarly approval.

Interface clarifications for future caller work (not added here):
- Strict HH:mm rejects annotated provider strings that the existing broader prayer service might accept. No stripping/normalization was authorized. Decide separately if validated annotation support is required.
- Null DST conversion takes the fail-closed path rather than Maghrib substitution. Missing/malformed Sunset takes the explicit flagged proxy path. No extra fallback exists.
- The specified provider-sunset label is used for unproxied morning instances despite morning having no Sunset anchor; UI must not describe that label as a morning dependency.
- Extended endpoints stay unset/disabled. Before-sleep remains Phase5. No clock fallback, overlap row, notification, previous-day reconstruction or window-selection UI was implemented.

## Safety and stop

No UI, Home/Learn/persistence changes. No network calls, dependencies installed, devices accessed, builds, installs, deployments, migrations or production configuration operations. Existing source religious content, counts, citations and reviewer decisions remain untouched.

STOP after Phase2. Await the user's explicit 'approve phase 3'.
