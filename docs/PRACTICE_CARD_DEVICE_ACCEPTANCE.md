# Practice card — staging device acceptance, 9 November 2026

Status: PARTIAL — final device continuation requires normal phone unlock. This report distinguishes initial device evidence from the final corrected build. No main-branch merge or production deployment.

## Checkpoint and build provenance

Branch: `codex/practice-card-20261109`.

- `788825b`: phases 1–4 checkpoint.
- `42b1d0a`: canonical LF review-export generation on Linux. No corpus change.
- `cece1df`: canonicalize the issued route reference's timezone token after Expo Router query decoding; owner/window validation remains exact.
- `17af080`: prevent a direct-collection first-frame flash while an issued practice route initializes.
- `6982fee`: UTF-8 preview banner, centralized copy and regression test.

Git works when executed outside the restricted sandbox. No Git configuration repair was required or performed. All checkpoint commits are on the feature branch, not main.

Cloud run 42586735285 built initial staging version 10012. The update retained the synthetic account session. Package `com.barakah.spiritualtracker.cloudqa` is distinct from production `com.barakah.spiritualtracker`. Production was not replaced, uninstalled or cleared. The optional Play Protect upload prompt was declined; security settings were not disabled.

Initial APK SHA-256: `3aaf7ed98d17ed4c70c3dff70ea06d8fdc7dcb73e70a8b0182aabb2c8e3d6d2c`.


Final source cloud run: 42592487008, commit 6982fee7410a4732b71228b652248caf6c2b1c8d. Final install/runtime results will be added after compilation finishes.

## Automated validation on final source

- Local TypeScript: PASS, exit 0.
- Cloud TypeScript: PASS.
- Cloud Jest: 657 tests passed, 0 failed; 73 suites passed; 26.88 seconds from JSON start to last suite completion.
- Content review export --check: PASS, 34 items.
- Timing review export --check: PASS, two draft definitions.
- Protected-path hash comparison: 166 files match base 22a2a4c. CRLF normalized to LF for text, binary bytes unchanged. No protected path changed.

The earlier 654-test cloud attempt failed the review-export parity check due to generator newline handling; the corrected run passed. A cold focused baseline test initially timed out at its existing 5-second limit; the rerun passed 13/13 without timeout changes or existing-test edits. Subsequent final-source full cloud run is green.

## Actual device evidence on initial version 10012

Device: Samsung Galaxy Z Flip6 SM-F741B, main display 1080x2640, density 3, logical width 360dp. Wireless ADB. User explicitly confirmed the staging identity is synthetic. No personal production account was used.

| Check | Result | Evidence / limits |
|---|---|---|
| Session retained across update/restart | PASS | Authenticated Home remained available |
| Real active evening card | PASS | Temporarily used provider Perth/Australia schedule; no fabricated persisted times |
| Draft label | PASS | Visible on card and confirmation |
| Font scales 1.0, 1.3, 2.0 | PASS for Practice card | Native captures; natural wrapping, no fixed-height clipping |
| Confirm collapsed and expanded explanation | PASS | Both screenshots captured; consent remains visible |
| Cancel | PASS | No confirmation and intention remained unchecked |
| Done only | PASS | Done record displayed; intention remained 0/1 |
| Done and update intention | PASS | Done record displayed; fixture intention became 1/1 |
| Undo | PASS | Confirmation removed; intention remained 1/1; uncertain-link explanation shown |
| Home flag-off comparison | PASS for compared capture | Old pre-Practice baseline versus verified flag-off screenshot; 2,688,150 compared pixels, zero changed after excluding status bar and ticking countdown |
| Start into evening practice collection | FAIL on initial build | Opened ordinary Morning collection. Corrected in final source; final runtime retest required |
| RAM-only synthetic preview | PASS except banner character | Morning ended/evening active returned; prayer card retained real Perth schedule; persistent actions disabled |
| Preview banner encoding | FAIL on initial build | Invalid character found and fixed in final source |
| Airplane-mode Waiting to sync/reconnect | PENDING | User chose wireless only and explicitly deferred this test |
| Spoken TalkBack verification | PENDING | No spoken user/device verification performed |

Existing prayer timetable clock digits wrap awkwardly at fontScale 2.0; protected HomePrayerSection was not modified. This is not a Practice-card clipping issue. Full Home accessibility at 200% is not accepted by this report.

## Capture inventory

Protected local evidence directory (not committed):
`C:/Users/wasif/Downloads/Barakah-Practice-Device-20261109/`

- practice-card-font-1.0.png, practice-card-font-1.3.png, practice-card-font-2.0.png
- confirm-collapsed.png, confirm-expanded.png
- done-only-intention-unchanged.png, done-linked-intention-updated.png
- cancel-no-write.png, undo-intention-retained.png, link-consent.png
- home-old-perth-flag-off.png: filename inherited from capture; this is an old pre-Practice baseline, not independent proof of its old flag setting.
- home-new-perth-flag-off-verified.png and journey-off-verified.png: actual new flag-off evidence.
- practice-learn-evening.png: initial FAILURE evidence, not a passing evening-entry capture.
- test-time-active.png and test-time-back.png: initial readonly preview, including encoding defect.

Raw profile captures remain local and are not published because they may contain account details.

## Optional shader evidence

Executed on the already-installed standalone `com.barakah.curlspike`, not the release Barakah /mushaf-evidence route (that route is dev-only). This does not establish current production-reader performance or acceptance.

Shader compiled yes; Fabric and Hermes true. Small pair 360x720: 2 textures, estimated 2,073,600 bytes. Large pair 1080x2400: 2 textures, estimated 20,736,000 bytes. Preset captures at 0.25/0.50/0.75 exist for both pairs. Radius ratio 0.300, angle 1.571, touch Y 0.500.

Slow auto sweep: overlay JS 119.9 / UI callback 120.1; gfxinfo 614 frames, 14 janky (2.28%), p50/p90/p95/p99 5/6/6/8ms. Fast: overlay JS 120.0 / UI callback 120.1; gfxinfo 625 frames, 23 janky (3.68%), percentiles 5/6/7/8ms. Refresh-rate setting and thermal state were not controlled, so these are informal observations, not GPU-FPS guarantees. Sweep start/end logs and gfxinfo are retained locally.

## Remaining finalization

Final APK inspection, installation, corrected route/banner retest, targeted fatal-log inspection, and restoration of temporary synthetic settings remain in progress. Airplane-mode and spoken TalkBack remain explicitly pending. No production data, SQL, B01/B02 rules, Home layout or religious content was changed.


## Final APK integrity

Cloud run 42592487008 succeeded. Final APK: versionCode 10014, versionName 1.0.0, 50,775,126 bytes; min SDK 24, target SDK 36, compile SDK 37. Label Barakah STAGING; package com.barakah.spiritualtracker.cloudqa.

SHA-256: `d3ba19f784f12c39204cd4924798f4076ec9fff57130218d9b7548ef2c4240e8`.
Certificate SHA-256: `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`, matching the installed staging identity. Artifact checksum matched apk-sha256.txt; embedded runtime bundle contains staging project hskfztwamaogkvlmzxbf and does not contain production project axbzivqsxvjwnrmvcocu.

Installation was requested with adb install -r. The phone locked during compilation; normal user unlock is required before completing the remaining interactive checks. No lock bypass was attempted.

## Handoff status

At 15:17 IST, Android still reported installed cloudqa versionCode 10012 and an active lock screen. Final 10014 installation is NOT verified. The corrected Evening route and UTF-8 banner are therefore PENDING on device, despite green automated tests. Initial successful interaction captures remain valid evidence for version 10012 only.

Temporary synthetic configuration still awaiting restoration through the app: prayer location Perth/Australia (original Mumai/India, method 3), Evening practice enabled and linked to the agent-created Practice validation intention; that intention remains checked after the deliberate Undo test. Quran-resume-in-card was observed enabled and needs resetting to its original off state. Font scale is restored to 1.0; dark theme retained. RAM-only test-time preview may remain active until staging is restarted. No SQLite/outbox data was cleared. These outstanding cleanup actions must not be reported complete.

Resume: unlock normally; finish optional installer interaction; verify 10014 installed; cold-launch staging; retest Start against the real active evening window; capture correct guarded Evening collection and preview banner; inspect app-scoped fatal logs; restore Mumai/India/method 3, reset only test-created Practice preferences and remove only the synthetic Practice validation fixture via existing UI. Preserve all unrelated saved state and queues. Airplane mode remains deferred by the user.

Files changed after checkpoint for runtime corrections: scripts/practice/export-review.cjs; src/features/practice/practiceNavigation.ts; src/features/practice/PracticeLearnEntry.tsx; src/features/practice/PracticeCard.tsx; src/features/practice/practiceCopy.ts; new tests/practiceRouteTransport.test.ts, tests/practiceDecodedEntry.test.tsx, tests/practiceUtf8.test.ts; this acceptance report. Existing tests and protected paths were not edited.
