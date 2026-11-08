# Staging Journey and reader update — 8 November 2026

## Build under validation
- Source commit: `28ead7979618227afda132691c998804f8c915e9`.
- Cloud run: https://github.com/wajahathalinajmi/Barakah-mobile/actions/runs/42489935634
- Dispatch inputs: `android=true`, `journey=true`.
- Expected package: `com.barakah.spiritualtracker.cloudqa` (update, no uninstall).
- Only allowed backend: staging `hskfztwamaogkvlmzxbf`.
- Production configuration remains unchanged and Journey defaults remain off.

## Changes
- Staging-only build-time eligibility switch for existing Journey resolver. No engine/rule/persistence changes. User opt-in, categories, routines, preferred windows and dismissals remain authoritative.
- Reader resolves direction from actual movement at update/release, including reverse flicks.
- Accepted turns use a 420 ms timing animation, independent of release velocity; narrower straight cylindrical fold.
- Long-press controls expose 100–140% text sizes. Above 100%, pages scroll rather than clipping verses. Existing `readerScale` preference is reused.
- Enlarged-text scroll completion refreshes snapshots. Reduced-motion and renderer-unavailable fallbacks remain.

## Automated validation
- TypeScript: PASS.
- Native suite: 404 tests / 49 suites PASS (13.421 seconds; preceding run 13.678 seconds).
- Added staging build tests prove explicit eligibility opt-in and production endpoint rejection.
- Cloud test job and standalone Android build: PASS (run 42489935634).

## Physical validation
Device: Samsung Galaxy Z Flip 6 (`SM_F741B`), authorized wireless ADB.

| Check | Result | Evidence |
|---|---|---|
| Update installation | PASS | `adb install -r` returned Success; installed versionCode 10010; no uninstall/storage clear |
| Package and signature | PASS | `com.barakah.spiritualtracker.cloudqa`; certificate matches prior 10009 artifact |
| Runtime backend isolation | PASS | Hermes bundle contains staging project ID and no production project ID |
| Authentication retained | PASS | Existing account reached authenticated Home/Profile after update and cold restart |
| Journey enabled | PASS | Existing Profile master switch, six categories, morning/evening routines enabled through UI |
| Personalization | PASS | Evening preferred windows selected for Quran/dhikr/reflection; existing saved counter selected; no progress/count fixtures invented |
| Live contextual Home | PASS | Quran card shows preferred-reading-time text; Evening adhkar replaces the generic continuation prompt |
| Recommendation destinations | PASS | Evening recommendation opens evening collection (24 items); Quran continuation opens saved An-Nisaa 15 / page 80 |
| Disable/re-enable | PASS | Master switch off restores saved-reading-place and generic dhikr cards; Quran position unchanged; switch restored on |
| Theme smoke | PASS | Enabled Home captured in light and dark; original dark theme restored |
| Text controls | PASS | Long-press panel shows 100% then 120%; enlarged Arabic visible; saved at 120% |
| Enlarged vertical scrolling | PASS | Screenshot after vertical gesture shows later verses 16–19 rather than initial verse 15 |
| Short fast next swipe | PASS | 190 physical pixels / 50 ms from middle: page 80 -> 81 at 120% |
| Short fast previous swipe | PASS | Reverse 190 physical pixels / 50 ms: page 81 -> 80 |
| Shader runtime | PASS | `[Mushaf reader] shader compiled: true` in actual staging process |
| Rendered fold | PASS (limited) | Live mid-drag screenshot shows straight shaded/warped fold; not a pixel-equivalence claim to Google Books |
| Cold restart persistence | PASS | Session and enabled contextual Home survived force-stop/relaunch; original page restored after probes |
| Bottom-tab smoke | PASS | Home, Quran, Learn, Rewards and Profile reached during testing |
| Error-log smoke | PASS (limited) | Checked staging PIDs 23276 and restarted process: no matching fatal, TypeError, ReferenceError, unhandled rejection, or SQLite error observed |
| All 604 pages / all times / extended performance | PENDING | Not exhaustively exercised on device; deterministic rule boundaries covered by regression tests |

Evidence retained outside Git at `C:/Users/wasif/Downloads/Barakah-Staging-Journey-Reader/`: `home-after-restart.png`, `home-light.png`, `journey-disabled.png`, `reader-120.png`, `reader-scroll.png`, `fold-live.png`.

APK: `app-release.apk`, 50,719,082 bytes. SHA-256: `7374790842ada4a075152a30a7c69af43dbef0f44a64096a63ae60f1f9cbc6f8`.
Certificate SHA-256: `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`.
Min SDK 24, target SDK 36. Staging-only QA signing; production app untouched.

Automation note: Home's ticking countdown sometimes prevents UIAutomator reaching idle. Screenshots were used instead; stale XML was not treated as fresh evidence. This is a validation-tool limitation, not evidence of a crash.

No reproducible blocking application error was observed in these checks. This is a bounded smoke test, not a claim that every application flow is error-free.

## Limits
- Existing preferences are not overwritten by build preparation. Enable through Profile on the staging account.
- Some recommendation categories require saved progress, selected routines, configured windows, and/or a valid prayer location. Missing context safely produces no suggestion.
- Shader/capture unavailable or reduced motion can intentionally use an immediate page change.
- Full 604-page/font-scale coverage is not established by unit tests.
