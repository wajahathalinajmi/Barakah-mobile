# Practice Card Phase 4 — closure iteration

Status: PASS for the authorized implementation/local-validation scope. The previously pending full-native-suite gate is CLOSED. Branch codex/practice-card-20261109. No commit or push.

## Per-item result

| Item | Result | Evidence |
|---|---|---|
| TypeScript and two consecutive full suites | PASS | 654/654 tests, 70/70 suites in each run; exact results below |
| Both export checks | PASS | 34 locked content items; two draft timing definitions |
| Lazy environment / flag-off behavior | PASS at isolated-module and mounted boundaries | New lazy-load test; existing flag-off Home base-tree/no-bridge tests pass in both full runs |
| Linked-intention disclosure | PASS locally | Consent sentence always visible; longer explanation initially collapsed under What does this affect?; mounted open/close test and whole-word copy test pass |
| Isolated staging time evidence | PASS locally | RAM-only, staging identity + existing Journey eligibility/opt-in, owner-bound, defensive copies, no tracker writes; preview blocks persistent actions |
| Device runbook | COMPLETE | docs/DEVICE_TEST_PRACTICE.md; commands documented, not executed |
| Production guard | PASS locally | 72 flag/eligibility/preference/claimed-identity/route combinations; actual reviews remain draft |
| Protected paths | PASS | 166 canonical content hashes match base 22a2a4c |
| Native rendering/device behavior | NOT VERIFIED | Nothing was rendered on a device; no build/install/device operations |

## Exact validation

Final source was checked using:

    node node_modules/typescript/bin/tsc --noEmit
    node node_modules/jest/bin/jest.js --runInBand --json --outputFile=C:/Users/wasif/AppData/Local/Temp/barakah-phase4-close-full-1.json
    node node_modules/jest/bin/jest.js --runInBand --json --outputFile=C:/Users/wasif/AppData/Local/Temp/barakah-phase4-close-full-2.json

Node executable: C:/Users/wasif/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe

| Check | Actual result |
|---|---|
| TypeScript | PASS, exit 0 |
| Full run 1 | 654 passed, zero failed; 70 suites passed; 19.106 seconds |
| Full run 2, immediately following | 654 passed, zero failed; 70 suites passed; 17.434 seconds |
| Snapshots | None |
| Cache | Not cleared between runs |
| export-review.cjs --check | PASS, 34 items; source unchanged |
| export-timing-review.cjs --check | PASS, two draft core definitions |

Both full runs are on the same final application/test source. Only documentation/audit evidence was written afterward. No existing tests were edited. The earlier seven failures/settings import failure are superseded by these actual green full runs, not merely by targeted evidence.

During implementation, a JSX delimiter and a readonly test-fixture assignment caused local TypeScript errors. Both were corrected before the final validation sequence. A focused four-suite run passed 13 tests. Existing B01/B02, content-lock, copy, Home and Learn regressions all ran in each full suite.

## Lazy environment fix: exact scope of the claim

Before the Phase 4 fix, src/features/practice/environment.ts statically imported expo-constants. Loading that adapter through the Home/settings dependency graph immediately traversed that import edge into expo-constants and its Expo/native dependencies (including expo-modules-core/Platform in the observed earlier failure).

The fixed adapter has no static expo-constants import: require('expo-constants') is inside practiceIdentity(). With the flag off, Home does not mount PracticeHomeBridge, settings do not mount PracticeSettings, and the adapter is not requested through those paths. Disabled/ineligible/default-off paths return before the active hook mounts. The isolated-module test proves importing environment.ts alone does not request expo-constants, then the explicit identity call requests it exactly once. Flag-off Home mounted tests compare the base rendered tree in both themes and assert that the practice bridge is never called. Both tests passed in the final full runs.

This is a dependency-EDGE claim, not a claim that expo-constants or expo-modules-core is globally absent from application startup. Unrelated Expo/router/native modules may already import them. No whole-app startup profiler or device was run. Static practice JS helpers/manifests are still imported; no active practice evaluation, subscriptions, timers, writes or navigation are started by flag-off Home. The fix does not change canonical flag defaults, identities, review requirements, authentication, schedules or persisted state. Canonical Journey policy is still OFF. No privileged production control was added.

## Disclosure and layout

linkDisclosure remains the same single consent sentence about existing consecutive-day tracking, milestones and completion charts. It remains visible when choosing a link in Settings and during linked confirmation. It is not ellipsized or forced to one visual line: it wraps at narrow widths/large font scales. The added longer explanation describes Done only, explicit intention update and Undo behavior; it starts collapsed and can be expanded using What does this affect? with accessibilityState.expanded. New link/confirmation openings reset it collapsed. No new claims about religious worth, metrics or religious content were added. The whole-word restricted-vocabulary check still passes.

Previous baseline card/Yours/Done height estimates in PRACTICE_CARD_PHASE4_ACCEPTANCE.md still apply when not confirming. The linked-confirmation state adds one min-44dp disclosure control (about 56dp at 200% if its label fits one line; more if wrapping requires it). Its longer paragraph is absent from the collapsed layout.

Updated source estimates, not measurements:

| Viewport | Scale | Initial card without/with Yours | Linked confirmation, explanation collapsed (approx.) |
|---|---:|---:|---:|
| 360x640 | 1.0 | 220 / 298dp | 520–560dp |
| 360x640 | 1.3 | 260 / 343dp | 600–670dp |
| 360x640 | 2.0 | 348 / 456dp | 900–980dp |
| 412x915 | 1.0 | 220 / 298dp | 480–530dp |
| 412x915 | 1.3 | 236 / 319dp | 550–620dp |
| 412x915 | 2.0 | 348 / 456dp | 820–900dp |

Confirmation estimates exclude the optional Yours row; add approximately 78/83/108dp at scales 1.0/1.3/2.0 when present. Expanding the explanation can add roughly 70–280dp depending on width/scale/font metrics. Source-reference disclosure has variable natural height. Existing Home scrolling accommodates these states; no fixed-height clipping, text shrinking or substantive ellipsis is used to force a fit. These conservative estimates use the source's padding, line heights, min targets and approximate Latin glyph widths, not native layout results. The staging preview warning adds further wrapping and is not part of production layout.

## Staging-only time override safety

New sibling route: /practice-evidence. It is not linked or controlled on Home and does not modify /mushaf-evidence. It is accessible only when the actual expo-constants identity is one of the two recognized staging identities AND the existing Journey flag result is eligible/enabled. Unknown/production identities fail closed even if route parameters or caller objects claim staging. UI practice identity overrides were removed; UI code now reads the actual adapter identity.

The tester enters an explicit ISO instant, YYYY-MM-DD, IANA timezone and seven strict plain HH:mm values. There are no default prayer times. evaluateWindows displays both returned window statuses or No window returned. All copy labels the input Test time - not real prayer times. The override is held only in module RAM, bound to the authenticated owner, lost on restart and ignored for another owner/identity or flag-off. Schedule objects are copied on write and read.

Only the practice hook receives this frozen synthetic now/schedule. The existing prayer card, provider service, real schedule object, system clock, B02 engine, authentication expiry checks and tracker are not modified. Flag resolution continues using REAL time. The override never calls commitState, synchronization, SQLite, network, notifications or analytics.

Strict no-write interpretation: while the preview is active, saving, Undo, dismissal, Start and Quran navigation actions are disabled. Direct command invocation through the hook is also rejected before commitState. This prevents synthetic confirmations or practice-context counting from leaking into saved activity. Use Clear test time and an actual current window to test persistence/navigation. The guide explicitly separates synthetic visual/state evaluation from real-window functional testing; if no current real window exists, those device checks remain pending. No additional permission was assumed for synthetic tracker writes.

Tests prove staging/flag gating, production absence, defensive schedule copies, owner isolation, unchanged real schedule/state, preview window selection, direct-command rejection and evidence input rendering. They do not substitute for native device behavior.

## Production guard evidence

All actual manifest, collection, item and window reviews remain draft. The new mounted matrix checks 2 eligibility values x 2 flag values x 2 enabled-preference values x 3 route values x 3 claimed identity values = 72 combinations while the actual adapter identity is production. Neither the practice card, Practice windows settings group nor time-evidence controls render. No commit is called. Existing production configuration, server authorization and RLS remain unchanged.

## Files in this iteration

Created:
- src/features/practice/testTime.ts
- src/features/practice/PracticeTimeEvidence.tsx
- app/practice-evidence.tsx (new route only; no existing protected route changed)
- tests/practiceIteration.test.tsx
- tests/practiceLazyEnvironment.test.ts
- docs/DEVICE_TEST_PRACTICE.md
- docs/PRACTICE_CARD_PHASE4_CLOSURE.md

Modified:
- src/features/practice/practiceCopy.ts — centralized disclosure/debug labels only
- src/features/practice/PracticeCard.tsx — collapsed explanation, accessible expanded state, disabled preview actions
- src/features/practice/PracticeSettings.tsx — collapsed link explanation/reset
- src/features/practice/usePracticeCard.ts — RAM-only preview input and write guard; actual identity only
- src/features/practice/PracticeHomeBridge.tsx — actual identity only
- docs/PRACTICE_CARD_PHASE4_PROTECTED_AUDIT.json — final evidence
- docs/PRACTICE_CARD_PHASE4_ACCEPTANCE.md — marks the historical pending gate superseded by this closure

No trackerProtocol, TrackerSession, B01/B02 internals, Journey rules, prayerTimes, Quran, Rewards, source data, package/config/lockfiles or existing tests were changed. No production data/configuration was touched.

## Protected-path audit

Same approved fallback as Phase 4: read base commit 22a2a4c through Git object-store commands and compare SHA-256 with working files, canonicalizing CRLF text to LF per core.autocrlf=true; binary unchanged. All 166 existing protected files match, zero mismatches. The JSON lists each path and both hashes. Git config was not changed to repair status/diff. New approved files do not exist in the base and are listed separately above; no protected existing route was edited.

## Verified / not verified / stop

Verified: final TypeScript; two consecutive full local suites; export locks; canonical protected-file equality; mounted/pure guards and behavior; accurate source-based prepare.cjs documentation.

Not verified: native builds, installation, device rendering, pixels, TalkBack, hosted staging Auth/sync, airplane-mode device recovery or real schedule accuracy. Nothing was rendered on a device. Device commands are documentation only. No network, devices, builds, installs, deployment or migration were used.

The runbook accurately states prepare.cjs enables eligible-users only in a staging build COPY; it is not a one-account allowlist. Use only one designated synthetic account/opt-in for that procedure. No grant, credentials, signing keys or account metadata were modified here.

No requested operation was refused. Potential synthetic tracker writes were deliberately blocked to honor the no-write override requirement. No additional approvals or production changes are needed to close the local test gate. All requested local acceptance items are complete; native/device validation remains explicitly unperformed. Stop here.
