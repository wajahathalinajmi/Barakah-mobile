# Practice Card Phase 4 — implementation and validation report

Status: HISTORICAL INITIAL REPORT. The pending gate is CLOSED by docs/PRACTICE_CARD_PHASE4_CLOSURE.md: two consecutive final full runs each passed 654 tests / 70 suites. The original results below are retained as history, not current outstanding failures.

Branch: codex/practice-card-20261109. No commit or push. No build, installation, deployment, migration, network request or device work was performed. Nothing was rendered on a device. No pixel-parity claim is made.

## Status per requested item

| Item | Status | Evidence / qualification |
|---|---|---|
| Git investigation and protected-path audit | PASS via approved hash fallback | 166 protected files match base 22a2a4c; see JSON evidence. Underlying status/diff failure remains unexplained. |
| Centralized product copy | PASS | practiceCopy.ts, whole-word restricted vocabulary test. Source/user-authored strings remain separate. |
| Flag, review and environment gates | PASS locally | Canonical Journey policy unchanged. Unknown identities fail closed; actual draft reviews deny production. Defaults do not mount active Home practice work. |
| Foreground hook and selection | PASS locally | At most one enabled active window; supported-version, normalization, review, date and dismissal checks; focused foreground 30-second timer with cleanup. No upcoming/ended card. |
| Card / Done / confirmation / Undo | PASS locally | Mounted explicit-confirm, cancel, double-tap, linked/unlinked, already-done, error, dismissal and announcement checks. Done-only is default. Undo never changes an intention. |
| Home integration / old suggestion filtering | PASS locally | Inserted after prayer section and before Intentions. Presenter filtering only; no Journey rule change. Both-theme flag-off serialized mounted trees match base, with and without an existing adhkar recommendation. |
| Guarded Learn entry | PASS locally | Opaque reference bound to an ephemeral owner-scoped live window/schedule; stale, forged, wrong-owner and flag-off cases denied. Direct Learn fallback preserved. |
| Learn context isolation | PASS locally | Optional context hides inferred tally, history panel, progress ring/bar and virtue field; source text, translation and count controls retained. Direct morning/evening mounted trees match base. |
| Settings | PASS locally | Per-window enable/link, consent disclosure, Quran-row toggle and reset use existing practice setters and one commitState call. Deleted links resolve unlinked. Old Journey controls remain separate. |
| Continue label | PASS locally | Read-only collection aliases, including shared-item morning/evening aliases. Never confirms or shows count values on the card. |
| Optional Quran row | PASS locally | Hidden by default/no position; uses the identical Home resume handler. Does not change confirmation. |
| Accessibility / responsive source analysis | PASS for source/mounted checks; device PENDING | Central labels, text states, >=44dp new controls, natural wrapping; estimates below. No device/TalkBack measurements. |
| Full native suite fully green | PENDING | Single full run failed; corrected affected suites pass. No second full run was executed because the user explicitly limited it to once. |

## Git diagnosis and audit method

Read-only investigation found a normal Hidden Directory at .git, not a .git pointer file. HEAD names the required branch. core.bare=false; no core.worktree override was reported. Initial GIT_* environment contained only GIT_PAGER. Git rev-parse reports the correct root and inside-work-tree=true, and object-store commands work, but status/diff still say 'must be run in a work tree'. Explicit process-only GIT_DIR/GIT_WORK_TREE and GIT_OPTIONAL_LOCKS=0 did not correct it. Hidden alone is not established as the cause. No Git configuration, index or worktree metadata was intentionally changed.

Fallback: git ls-tree/git show read base-commit objects; SHA-256 compares them to current protected files. Text CRLF is canonicalized to LF in line with existing core.autocrlf=true; binary bytes are unchanged. This is repository-content equality, not a claim that every raw checkout line ending equals a Git blob. Initial narrow audit: 63 matches. Expanded final audit: 166 matches, zero mismatches.

Protected groups include services, state, Journey, Quran, Rewards, untouched Home/Learn/Profile files, routes, plugins/modules, source data, configuration/package/lockfiles and all pre-existing committed tests. Only the four explicitly authorized Home/Learn/Profile integration files are excluded from those screen groups. Phase 3 practice files were already outside base commit; this phase changes records.ts as listed below. Existing tests were not edited.

Evidence: docs/PRACTICE_CARD_PHASE4_PROTECTED_AUDIT.json includes every audited path and canonical base/current SHA-256. No secrets or user records are included.

## Implementation details

- Home mounts the bridge only behind the existing Journey flag. The bridge gates defaults and publication before mounting the active hook. It reports visibility at the presenter boundary; an old adhkar suggestion is suppressed only while the practice card is visible. Personal counters and saved data remain intact.
- The hook uses the already-fetched Home schedule. It never fetches, schedules notifications or logs activity. It reuses resolveCoreWindowEligibility, normalizeProviderTimings, evaluateWindows, resolvePracticePreferences, the record selector and existing Journey dismissal helpers.
- Compatibility dismissal IDs begin journey-v1|practice| and include window date/ID/definition/start/end/timezone identity. Existing parser and <=26-hour limit are unchanged. Core same-day instances stay within this scope. No completion/count/intention write occurs on dismissal.
- practiceRuleVersion=1 is independent of B02's rule version. Navigation references use an internal versioned format and carry no owner ID, credentials, counts or personal content. The ephemeral registry retains one owner-bound context, copied schedule and window. Revalidation checks the current owner, flag, publication gate and recomputed active instance. Process restart loses the registry and falls back safely to direct Learn; route params do not create authority.
- Existing commitState is the single write path. The synchronous in-flight guard spans local save completion. The callback rechecks live owner, state and eligibility before applying the command. No second synchronization architecture is introduced.
- records.ts gains optional updateIntention. Existing pure-command callers retain their prior default behavior; the new UI always supplies the explicit choice, default false. Done-only may retain link metadata with wroteLog=false without changing logs. Undo only removes the record and prunes containers. No arrays/empty containers/variantChoices are introduced under practice.
- Source details disclose sourceReference strings verbatim from the locked manifest only after explicit action. No Arabic, translation, ruling, virtue, citation or approval was authored. Timing/collection/item reviews remain draft and variant review unresolved.
- Practice-only evidence controls meet 44dp targets; direct Learn continues using its original evidence component. Existing Arabic shaping/rendering contracts are untouched.
- Settings are keyed by owner and guard stale owner/flag callbacks. Links require a separate disclosure and Accept link action. No bedtime, subsets, variants, history, notifications, quiet hours, analytics or new progress metrics were added.

## Exact file list

Created source:
- src/features/practice/practiceCopy.ts
- src/features/practice/environment.ts
- src/features/practice/practiceNavigation.ts
- src/features/practice/usePracticeCard.ts
- src/features/practice/PracticeCard.tsx
- src/features/practice/PracticeHomeBridge.tsx
- src/features/practice/PracticeLearnEntry.tsx
- src/features/practice/PracticeSettings.tsx
- src/features/practice/PracticeEvidence.tsx

Modified source:
- src/features/practice/records.ts — optional explicit intention-update choice; existing default retained.
- src/features/home/HomeScreen.tsx — gated insertion, presenter filter and shared existing Quran resume handler.
- src/features/learn/LearnScreen.tsx — guarded practice entry and direct-entry fallback state.
- src/features/learn/DhikrSection.tsx — optional practice context only.
- src/features/profile/JourneyPreferences.tsx — gated practice settings group only.

New tests/fixtures:
- tests/practiceHomeBaseline.test.tsx
- tests/practicePhase4.test.tsx
- tests/practiceLearnPhase4.test.tsx
- tests/practiceCopyPhase4.test.ts
- tests/practiceNavigationPhase4.test.tsx
- tests/practiceEnvironmentPhase4.test.ts
- tests/fixtures/phase4HomeBaseline.tsx
- tests/fixtures/phase4DhikrBaseline.tsx

Baseline fixtures come from base 22a2a4c with imports/assets relocated for testing. They are new reference files, not edits to existing tests.

Documentation:
- docs/PRACTICE_CARD_PHASE4_ACCEPTANCE.md
- docs/PRACTICE_CARD_PHASE4_PROTECTED_AUDIT.json

## Source-based layout estimates (not rendered measurements)

Home content padding is 14dp per side. Card padding is 12dp, border approximately 0.75dp each side: usable text widths are about 306.5dp at 360 and 358.5dp at 412. New actions stack vertically with minWidth/minHeight 44 and 10dp vertical padding; text/wrapping may increase heights. Main text uses 12/18 for descriptive lines, 14/21 for heading and existing HomeText defaults elsewhere. No fixed card height, substantive ellipsis or font-scale cap exists. More/source/confirmation disclosures grow naturally inside the existing ScrollView.

Approximate initial draft card heights below exclude its 12dp bottom margin. Estimates use average Latin character widths; actual font metrics/platform wrapping will differ.

| Viewport | Font scale | Not-started card | With Yours/Quran row | Compact Done, without Quran |
|---|---:|---:|---:|---:|
| 360x640 | 1.0 | ~220dp | ~298dp | ~122dp |
| 360x640 | 1.3 | ~260dp | ~343dp | ~137dp |
| 360x640 | 2.0 | ~348dp | ~456dp | ~186dp |
| 412x915 | 1.0 | ~220dp | ~298dp | ~122dp |
| 412x915 | 1.3 | ~236dp | ~319dp | ~137dp |
| 412x915 | 2.0 | ~348dp | ~456dp | ~186dp |

Yours adds roughly 78/83/108dp at scales 1.0/1.3/2.0, including separator, spacing, heading and one action. Add the same allowance to Done when enabled. A long linked-confirmation disclosure may make the card approximately 480–900dp before Yours, depending on width/scale. Source references have variable unbounded natural height. These states intentionally scroll; fitting the whole card above the fold is not promised. At 360x640/200%, prior header/prayer content plus the card requires scrolling. Controls and religious text are not shrunk or clipped to force a fit. Existing panel overflow clips rounded decoration, not a fixed-height text area.

Mounted checks cover labels/roles/minimum action targets and no new maxFontSizeMultiplier cap. Native larger-text layout, TalkBack focus, actual wrapping, RTL and screen-reader announcements remain manual/device validation, not proven by estimates or serialization.

## Tests and actual results

Node executable: C:/Users/wasif/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe

- Final TypeScript: node node_modules/typescript/bin/tsc --noEmit — PASS, exit 0.
- New focused tests before full run: 43 passed / 6 suites, zero failures, 12.068 seconds. The concise why-line copy was finalized afterward and is covered by the subsequent full/affected runs.
- Full suite ONCE: node node_modules/jest/bin/jest.js --runInBand --json --outputFile=C:/Users/wasif/AppData/Local/Temp/barakah-phase4-full.json — 636 passed, 7 failed; 643 executed tests; 66 suites passed, 2 failed; 36.696 seconds. One failing settings suite did not load, so its five tests were absent from that executed total.
- Cause: existing Journey tests intentionally mock only their old Router/React Native surface. The new eager native environment import and active-hook mount for disabled practice contexts exceeded that surface. Fix: lazy fail-closed environment resolution plus earlier default/publication gates, preserving direct flag-off Learn fallback. Protected test files were not changed.
- Affected regression rerun after correction: 55 passed / 8 suites, zero failures, 13.811 seconds. Includes all 43 new tests plus all 12 tests in journeyHomeUI.test.tsx and journeySettingsUI.test.tsx. Thus the observed failures are resolved in targeted validation, but a clean full run on the final corrected source has NOT been observed.
- Both export --check scripts: PASS, 34 content items and two draft core definitions. Source locks and review decisions unchanged.
- Final protected audit: PASS, 166 matches, zero mismatches against base objects.

Affected command:

    node node_modules/jest/bin/jest.js --runInBand --runTestsByPath tests/journeyHomeUI.test.tsx tests/journeySettingsUI.test.tsx tests/practicePhase4.test.tsx tests/practiceLearnPhase4.test.tsx tests/practiceHomeBaseline.test.tsx tests/practiceCopyPhase4.test.ts tests/practiceNavigationPhase4.test.tsx tests/practiceEnvironmentPhase4.test.ts --json --outputFile=C:/Users/wasif/AppData/Local/Temp/barakah-phase4-affected.json

Earlier focused fixture failures were corrected without changing existing tests: separately mounted callback identities were incorrectly compared; AppState was not explicitly active; a count-substring assertion matched a palette hex value; a one-letter owner assertion matched Asia; announcement mocks retained prior calls. Final tests compare serialized structure and actual text/route fields instead.

## Verified versus unverified

Verified locally: flag-off mounted Home and direct Learn structure with stable mocked boundaries, current feature selection and controls, foreground/background timer cleanup, alias label behavior, owner/ref rejection, command persistence callbacks, source disclosure, settings consent/reset, new target sizes, and protected repository content.

Not verified: devices/emulators, actual pixel positions, native 200% layout, TalkBack, SQLite runtime, hosted authentication/sync, real provider responses, performance or a clean final full-suite rerun. Existing underlying B01/B02 code is unchanged; this phase does not claim new hosted acceptance.

## Remaining gate and decisions

No special STOP condition was triggered: baseline Home proof passes within mounted scope, direct Learn is isolated, and protected hashes match. However the fully-green-full-suite acceptance requirement remains PENDING. A second full run is needed to close it after the corrected gates. It was not executed because the user explicitly required the full native suite ONCE. This report does not convert the affected rerun into a full-suite pass.

No permission was sought for ordinary scoped edits. Unapproved builds, devices, network, migrations, protocol changes and protected-test edits were not performed. Canonical Journey remains OFF; production stays barred by draft reviews. Stop here and wait for the user's next instruction, including authorization for another full regression run if desired.
