# B02-A acceptance report — Context collection and deterministic engine

Date: 2026-10-25 (Asia/Calcutta).
Status: **B02-A complete as a standalone, locally validated engine.**
**B02-B, B02-C and B02-D have not begun. Overall B02 is not complete.**

Authority: user explicitly approved B02_IMPLEMENTATION_AUDIT.md and B02-A.
This milestone adds no runtime UI integration, flag, preference storage or deployment.

## Exact files added

Active native root: `C:/Users/wasif/Downloads/Barakah-mobile/`.

| File under that root | Responsibility |
| --- | --- |
| src/features/journey/types.ts | Typed input/context, preference-as-input, schedule request envelope, source readiness, completion/dismissal, typed destination and recommendation/result contracts. |
| src/features/journey/timeContext.ts | Explicit-clock timezone/date collection, local app windows, overlaps, DST-safe boundaries, overnight validity and midnight period identity. |
| src/features/journey/selectors.ts | Existing tracker and source catalogue to minimal context; validated prayer freshness/identity, source-target completion, saved Quran/counters and explicit evidence. |
| src/features/journey/rules.ts | Six activity rules, reviewed priority constants, supportive copy, source IDs, stable candidate IDs and exclusive validity. |
| src/features/journey/engine.ts | recommend(input): context collection, eligibility, exact dismissal/completion filtering, deterministic ranking and primary recommendation. |
| tests/journeyFixtures.ts | Synthetic tracker/provider/preferences data and immutable-input fixture helper; no real accounts. |
| tests/journeyTimeContext.test.ts | Calendar, timezone, DST, half-open windows, invalid/overlapping windows and overnight/midnight tests. |
| tests/journeySelectors.test.ts | Existing catalogue/count/progress adapters, missing/malformed/unknown evidence, schedule identity/freshness, privacy and deterministic counter fallback. |
| tests/journeyEngine.test.ts | All rules, ranking conflicts, targets/reasons/sources, completion/dismissals, stable IDs, offline inputs, determinism and frozen input tests. |

Documentation: this report is stored at both roots under `docs/B02_A_ACCEPTANCE.md`.
The website documentation files `docs/B02_IMPLEMENTATION_AUDIT.md` and
`docs/B02_SPIRITUAL_JOURNEY.md` receive brief status cross-references so their
historical pre-implementation findings/proposals are not mistaken for current A status.

## Reuse and strict scope

Reused without modification:

- `src/features/home/homePresentation.ts`: `dateInZone`, `prayerInstant`, `timetableNames`.
  No second prayer-time calculator. The existing five-minute NOW display contract
  remains unchanged; engine prayer advice concerns an approaching prayer only.
- `src/features/home/tasbeehData.ts`: `countersForDay` preserves dated, hidden and
  deleted-counter semantics. Invalid legacy rows are guarded before calling it.
- `src/features/learn/library.ts`: `routine(mode)` supplies the full unfiltered
  existing morning/evening catalogue. No duplicated content or search-based completion.
- `src/features/home/homeData.ts`: `reflectionForDay` checks an existing authored prompt.
- Existing `TrackerState` and `PrayerTimes` types; no fields were added to either.

A before/after SHA-256 comparison confirmed **all 93 pre-existing files under
src/, app/, tests/ and scripts/ were byte-identical**. Exactly nine new engine/test
files were added in those directories. No Home, navigation, B01, auth or existing
business-logic source file was edited. No dependencies were installed.

The input preference and dismissal types are contracts, not B02-B implementation:
there is no settings UI, normalization/write pipeline, tracker namespace or flag.
No application route imports or invokes the engine. No runtime behaviour changes
until separately approved integration work.

## Public contract

Entry point: `src/features/journey/engine.ts`, `recommend(input)`.

Input is explicit: now, IANA timezone, selected day, owner readiness, existing tracker
state, enabled categories/routines, chosen time windows, source availability,
validated schedule request metadata, optional Quran chapter metadata, completion
and dismissal evidence and optional last-dhikr interaction evidence.

Output:

- `recommendations`: deterministic ranked candidates.
- `primary`: highest ranked candidate, or null.
- Each candidate includes `id`, `ruleVersion`, `activity`, `slot`, `priority`,
  `explanation`, typed `destination`, `validFrom`, exclusive `expiresAt`,
  `periodKey`, `targetKey` and `sourceIds`.

IDs include version, activity, timezone, day, period and target; changing a displayed
remaining minute does not change a prayer candidate's identity. Daily periods and
IDs reset at midnight. Sorting uses numeric priorities and deterministic code-point
keys; personal counters use a valid interaction marker or stable counter-ID order.
Neither array ordering nor a saved reading position is treated as proof of recency
or completion.

## Implemented rule behaviour

| Activity | Priority | Eligibility / safeguards |
| --- | --- | --- |
| Approaching prayer | 100 | Valid actual event within explicit/default 15-minute approach interval. Configured range is 1–60 minutes. Excludes Sunrise; expires at prayer time, data expiry or local midnight. Does not infer performance or missed Salah. |
| Morning adhkar | 70 | Selected category/routine, available existing sourced catalogue, optional app window (default 05:00–11:00). Full compatible recorded completion suppresses it. |
| Evening adhkar | 70 | Same, independent period/count keys; optional app default 17:00–22:00. |
| Quran continuation | 65 | Saved surah/ayah validated against supplied chapter metadata and an explicitly supplied reading window. Opening a verse does not mark completion. |
| Personal dhikr continuation | 50 | Explicitly selected, current-day, non-hidden existing counter with compatible day evidence or a valid last-interaction marker; explicit window required. No invented target/reward. |
| Optional reflection | 30 | Existing app-authored prompt and selected window; compatible saved daily note or explicit completion suppresses it. |

Morning/evening defaults and user windows are **optional product preferences, not
claims about prescribed religious timings**. All windows are half-open. Same-activity
overlap, equal start/end, invalid local times and ambiguous/nonexistent DST boundaries
fail closed. Overnight windows are supported, with validity clipped at local midnight.

Recommendations reference existing Quran positions and source catalogue identifiers.
Personal counters use `user-counter:` source IDs; reflections use `app-authored:`.
They are not presented as verified religious narration or generated religious authority.
The engine authors no Quran text, Hadith citation, virtue, obligation or reward.

## Completion, dismissal, privacy and offline handling

- Existing dated records have no stored timezone. `recordsTimeZone` must attest their
  day convention before their counts, linked habits or notes can suppress a suggestion.
  Missing/mismatched convention means unknown, not completed or missed.
- Adhkar completion uses every item in the unfiltered source routine and valid
  positive source targets. Missing targets/malformed counts remain unknown.
- Habit logs suppress only explicitly linked activities with still-existing habit IDs.
  Salah performance is never inferred from names, categories or unchecked intentions.
- Explicit completion records are scoped by activity/date/zone and optional exact
  target/period. Dismissals match exact recommendation IDs and exclusive expiry.
  Neither is persisted or cleaned up by the engine.
- No journal bodies, account IDs/emails or user-entered dhikr names appear in the
  returned IDs/explanations. It reads note occurrence date, not note body content.
- Prayer input must retain the existing service's requested location/method and
  provider timezone/date. Missing, contradictory, malformed, future-fetched, expired
  or >=24-hour-old schedules cannot create prayer advice. Actual tomorrow Fajr
  requires an actual date-correct supplied schedule; no timetable extrapolation.
- Offline is an input condition, not a network operation: available cached source
  metadata/progress can produce continuation, while absent/unsafe prayer data is
  omitted. No fetch, clock subscription, random number, timer or state write occurs.
- Tests explicitly freeze inputs and reject any ambient Date.now, random or fetch use.

## Validation and acceptance

Final commands executed in the active native project with its installed toolchain:

```
node node_modules/typescript/bin/tsc --noEmit
node node_modules/jest/bin/jest.js --runInBand
```

| Validation | Result |
| --- | --- |
| TypeScript | PASS |
| Full native Jest | **232 tests, 24 suites passed; 0 failures, 0 snapshots** |
| New B02-A contribution | **116 tests across 3 new suites** |
| Pre-existing baseline | **116 tests across 21 suites retained and passing** |
| Final full-suite duration | 8.495 seconds |
| Original code/test/script scope hashes | **93 original files unchanged; exactly 9 new files** |

An earlier targeted run passed 108 new tests; eight additional hardening cases
were then added. An initial TypeScript error in parameterized window-test tuple
shape was corrected before the final successful validation. No failing tests were
skipped or removed. There are no remaining observed test/type failures.

Coverage scenarios include morning/afternoon/evening, exact prayer/window boundaries,
Sunrise exclusion, provider timezone differences, missing/stale schedules, real
next-day Fajr, midnight/overnight windows, DST 23/25-hour days and gaps/folds,
missing/invalid Quran targets, source availability, complete/partial/unknown routines,
explicitly linked habits, scoped completion/dismissal, deterministic priority ties,
counter order/recency/hidden/deleted records, malformed legacy rows, offline input,
input immutability and private text omission.

No website runtime code changed; no generated web journey bundle was produced.
No device, browser integration, build, APK install, production API/RLS probe or
migration was performed for B02-A. Those are not claimed by these unit regressions.

## Known limitations and dependencies

1. **Unconnected by design:** Home does not receive these outputs yet. There is no
   feature flag, preference storage, dismissal action, notification or background task.
2. **Caller responsibilities:** existing services supply data; this pure module cannot
   establish network provenance or server authorization. A future adapter must supply
   honest request identity/freshness and owner/readiness evidence. The ownerReady
   boolean is a lifecycle input, not an authentication/security boundary.
3. **Quran metadata:** valid supplied chapter metadata is required to validate the
   saved ayah against its particular surah. Missing metadata safely omits this rule,
   even if a progress record exists. Future integration must provide already obtained
   verified/cached chapter metadata without inventing it.
4. **Legacy history:** records without compatible timezone evidence remain unknown.
   Actual recency markers are input-only; none were added to or written into tracker data.
5. **Sources:** the existing catalogue provides references/classification. This work
   does not independently certify every narration/grade or settle timing differences.
6. **DST:** ambiguous/nonexistent boundaries are omitted, not arbitrarily resolved.
   Callers must use a consistent IANA zone identifier for period/evidence identity.
7. **Shared-web packaging:** TypeScript is framework-independent and imports existing
   pure helpers/catalogues. The existing library module imports additional catalogues;
   assess generated bundle size/dependency packaging in B02-B. No browser parity or
   production bundle claim is made in A.
8. **Release gates:** B01 production activation/live two-account validation remains
   separately pending in existing reports. This engine neither changes nor repairs it.
   Persistence, flag rollback, mounted destinations and actual cross-device behaviour
   require B02-B/C/D approval and validation.

## Acceptance decision

The approved **engine-only B02-A scope is complete**: typed contracts, selectors,
time utilities, all six rules, deterministic ranking and comprehensive passing tests.
The approved Home, navigation, accounts and saved data remain untouched.

**Stop here. Await approval for B02-B.** Do not interpret this report as overall
B02 completion, production readiness, permission to deploy or permission to start
later milestones.

Machine-readable scope comparison: C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker/docs/B02_A_SCOPE_CHECK.json (documentation evidence only).
