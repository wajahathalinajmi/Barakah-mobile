# B02-D — Validation and rollout readiness

Date: 2026-10-26 (Asia/Calcutta). Started 2026-10-25; resumed 2026-10-26.

Roots: W = `C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker`; M =
`C:/Users/wasif/Downloads/Barakah-mobile`. Native source paths below are relative
to M; screenshot/log evidence is under W/docs. This report is mirrored to M/docs.

## Device follow-up — 2026-10-26

The verified APK was subsequently installed successfully with `adb install -r` on
an authorized Galaxy Z Flip 6. Cold launch succeeded; the signed-in session was
retained, first-install time stayed unchanged, and last-update time became
2026-10-26 00:31:14. Dark-theme Home and Profile were inspected live. The inspected
current-process logs contained no fatal exception and zero React Native error
lines. Profile hides contextual controls as expected with the release flag off.

No counter, intention, profile field or preference was edited. The app was left
on Home. The existing “Sync upgrade is not active on the server. Your edits remain
on this device.” warning is visible. Live enabled-journey testing, both-theme/device
font-scaling, TalkBack and real server cross-device validation remain pending.
This is a bounded startup/Home/Profile smoke check, not a full-device pass.

Private screenshots/hierarchies are outside Git in
`C:/Users/wasif/AppData/Local/Temp/Barakah-B02D-device-20261026`. Only non-sensitive
summary metadata is saved as `docs/b02-d-evidence/device-validation.json`. Temporary
phone-side captures were removed. The earlier no-device/no-install statements
below describe the initial validation session; this follow-up supersedes them.

## Verdict

**Local validation is complete. Closed-beta/production rollout is NOT ready.**
Live Android enabled/disabled interaction, TalkBack and real Supabase two-account
cross-device checks remain unverified. Do not interpret passing local tests or a
successful APK build as completion of those gates.

Production `spiritualJourneyEnabled` remains default-off. No deployment,
production migration, admin entitlement grant, production test-data write,
installation, signing-identity change or Home redesign was performed.

## Fixes made during validation

### Stale render-time clock — reproduced and fixed

The native journey hook used its last timer value as the current time. After a
long blur/pause, it could briefly render recommendations using an expired session
before effects refreshed the clock. A new mounted test recorded every render and
reproduced this behaviour.

`src/features/journey/useSpiritualJourney.ts` now samples `Date.now()` on every
render. Timer state schedules refreshes only; it is no longer an authority for
eligibility time. The regression passes, including the intermediate renders.
The existing 15-second refresh interval, focus/background cleanup and Home layout
are preserved. This does not add a background timer while disabled.

### Malformed boundary inputs — hardened

`src/config/featureFlags.ts` now rejects missing input/session-user/release objects
and requires literal boolean readiness/support values. Invalid JavaScript/browser
input fails closed instead of throwing or accepting truthy strings. Existing
valid eligibility policies and the shipped off policy are unchanged. The shared
browser bundle was regenerated from canonical TypeScript.

## Validation results

| Check | Actual result |
| --- | --- |
| Native TypeScript `tsc --noEmit` | PASS |
| Complete native Jest suite | **334 tests, 33 suites passed**, no snapshots |
| Complete website Node suite | **59 tests passed**, no skips |
| Isolated PGlite B01 database/RLS suite | **12 tests passed** |
| Shared TypeScript/browser generator `--check` | PASS |
| Android Expo production export | PASS: Android Hermes bundle, 1,911 modules, 98 assets |
| Android Gradle release build | PASS: `:app:assembleRelease`, offline, arm64, 438 actionable tasks |
| APK signature | PASS: APK Signature Scheme v2, one signer |
| Embedded Android bundle | Present, Hermes header `c61fbc03c103191f`, journey identifier present |
| Physical installation/runtime | **PASS default-off update/startup/Home/Profile smoke; enabled/full runtime remains pending** |
| Deployed Supabase auth/RLS/cross-device test | **PENDING: no staging project or approved isolated accounts** |

Native final run: 9.626 seconds. An earlier run, concurrent with Gradle, had one
5-second mounted setup timeout (333 passed, one timeout). The subsequent complete
run passed unchanged assertions and the default timeout; no timeout was raised to
hide a failing behaviour. The stale-clock test initially failed and passed only
after the runtime fix above.

Database tests use a local PostgreSQL-compatible PGlite engine and synthetic Auth
roles/`auth.uid()`. They exercise SQL permissions, owner isolation, anonymous denial,
CAS/idempotency, lost replies, setup reruns and JSON preservation. They do not
verify deployed Supabase JWT validation, production grants or multi-connection
server contention. No production migration was run.

Additional B02-D native tests cover expired-session refocus (including intermediate
renders), aborting a late metadata response after opt-out, cold offline metadata
fallback, malformed flag inputs, and offline opt-out reconciliation across two B01
clients without losing concurrent dated counter progress. Existing morning,
afternoon/evening, prayer boundaries, timezone/midnight, missing/stale inputs,
completion evidence, ranking, dismissal, immutable input, ownership, baseline
navigation and rollback regressions remain in the full suite.

## Browser validation and evidence

The fixture-only browser runner now supports `morning`, `evening`, and
`provider-outage` scenarios through environment variables. Each scenario covers
light/dark, 360px/412px and policy disabled/enabled: eight cases per scenario. **All 24 cases passed on the final rerun.**

Evidence under `docs/b02-d-evidence/<scenario>/`:
- Eight Home screenshots per scenario.
- `validation.json` with card rectangles, page errors, request counts and scenario.

The evening fixture is 17:55 in Asia/Kolkata, exactly the configured 15-minute
lead boundary for source-fixture Maghrib at 18:10. It checks the “soon” label,
Evening adhkar destination, same-slot dismissal fallback and unchanged counts.
The provider-outage fixture rejects external Quran metadata/prayer requests while
serving local app/content files; it checks honest unavailable-prayer and baseline
Quran fallback, with the bundled adhkar collection still reachable.

These fixtures also check unchanged enabled/disabled card geometry (one-pixel
assertion tolerance), no horizontal overflow, keyboard context-menu dismissal,
historical-day fallback and 150% text/reduced-motion at 360px. They demonstrate
preservation of current Home geometry, not pixel-perfect original-mockup parity.
They are not a guarantee of a cold browser launch with all networking disabled;
the website has no newly implemented service-worker/offline-shell system.

The final resume initially encountered an Edge launch failure in the restricted
Windows sandbox. The runner was retried outside that restriction against local
fixtures only. See the generated scenario JSON for the final case results.

Reproduce from the website directory using the available Node runtime:

```powershell
$env:BARAKAH_JOURNEY_SCENARIO='evening' # morning or provider-outage also supported
$env:BARAKAH_VISUAL_OUTPUT='docs/b02-d-evidence/evening'
node tools/journey-home-visual-check.cjs
node --test tests/*.cjs
node --test tools/b01-db-tests/migration.test.cjs
```

From the native project: `pnpm typecheck`, `pnpm test`; generator parity:
`node scripts/build-web-journey.js "<website>/spiritual-journey.js" --check`.
The recorded runs used the installed Node runtime and repository binaries directly,
equivalent to those package scripts. No package upgrade or dependency was added.

## Android artifact and device status

Active native project:
`C:/Users/wasif/Downloads/Barakah-mobile`.

Validated candidate:
`android/app/build/outputs/apk/release/app-release.apk`.
Package `com.barakah.spiritualtracker`, versionName `1.0.0`, versionCode `1`,
min SDK 24, target SDK 36, compile SDK 37, arm64-v8a. Artifact hash and embedded
bundle details are in `docs/b02-d-evidence/apk-validation.json`; build output is
in `android-build.log`. The signing configuration/identity was not modified.
A same-version local update is not a new store release or production approval.
The build follows the existing script's `-x lintVitalRelease` setting; Android
lint was not run, and assembly success is not a lint-clean claim.

A Samsung SM-F741B (Galaxy Z Flip 6) was briefly authorized on 2026-10-25. Read-only
metrics: 1080×2640, density 480 (360dp width); installed version 1.0.0/code 1,
last update then 2026-10-25 18:01:26. Subsequent resume/final ADB checks list no
connected device. No APK was installed, no app data was erased, and no live Home,
recommendation, larger-font or TalkBack result is claimed.

The APK was built with the release flag off. Testing enabled native recommendations
still requires an authorized isolated test setup; an off-policy build cannot
prove the enabled branch merely by being installed. No production account metadata
was changed to bypass that gate.

### Existing manifest issue requiring review

The actual packaged APK contains `RECORD_AUDIO`, `SYSTEM_ALERT_WINDOW` and legacy
external-storage permissions. Microphone/overlay declarations already exist in
`android/app/src/main/AndroidManifest.xml`; no audio-recorder usage was found in
the inspected app/src source. These permissions were not introduced or removed by
B02-D. Review necessity and reproducible Expo-plugin/manifest cleanup in a separate
focused change before public distribution. Do not assume `microphonePermission:
false` alone proves Android microphone permission is absent from the package.

Gradle also reports existing deprecated APIs/flags and Kotlin catalog/plugin
version differences. The build succeeds; these warnings are maintenance debt,
not a reason to claim future Gradle compatibility. No framework upgrade was made.

## Scope and files changed

Native:
- `src/features/journey/useSpiritualJourney.ts`: fresh render-time clock fix.
- `src/config/featureFlags.ts`: malformed-input fail-closed validation.
- `tests/journeyHook.test.tsx`: lifecycle/late-response/offline regressions.
- `tests/journeyFlags.test.ts`: malformed input/release regressions.
- `tests/journeyPersistence.test.ts`: synthetic two-client offline opt-out test.

Website:
- `spiritual-journey.js`: generated shared validation change.
- `tests/journey.test.cjs`: malformed browser input regression.
- `tools/journey-home-visual-check.cjs`: reusable evening/outage scenarios.

Documentation/evidence:
- This report (`docs/B02_VALIDATION.md`).
- `docs/B02_D_SCOPE_CHECK.json` and `docs/B02_D_ROLLOUT_READINESS.json`.
- `docs/b02-d-evidence/` logs, APK metadata, fixture screenshots and measurements.
- Historical plan/audit status pointers.

Scope hashes compare 116 original native src/app/tests files: only the five
native files above changed. No Home UI file, B01 implementation, route, database,
religious source, asset, theme token or release-policy value was changed.

## Rollout gates and next actions

**Closed beta remains blocked by unverified gates; do not enable or distribute yet.**

1. Authorize an isolated Supabase environment and two synthetic accounts; review
   B01 migration/cutover first, apply only with explicit approval, then validate
   actual JWT/RLS, RPC permissions, owner isolation and cross-device offline/retry.
   Existing B01 documentation says the production RPC was not activated; this run
   did not inspect or change production state and cannot confirm a server cutover.
2. Reconnect the phone and install the validated candidate as an update, never by
   uninstalling or clearing data. Verify default-off startup/auth/baseline and logs.
3. Provide an isolated native QA fixture/test-account setup for enabled testing.
   Validate morning/evening/prayer/expiry, dismissals, foreground/restart/offline,
   both themes, larger fonts and TalkBack without using real practice records as
   destructive test fixtures. Do not silently change the shipped policy to test.
4. Review the existing manifest permissions noted above.
5. Review B02-B rollout instructions and known kill-switch limitation, then obtain
   explicit activation/release approval. There is no percentage rollout service or
   instant remote kill switch for an offline installed APK. This milestone does
   not authorize implementing a remote config service or granting production access.

Flag-off rollback preserves Quran progress, dated dhikr, intentions, preferences,
B01 outboxes and authentication. Personal opt-out reconciles through existing B01;
another offline device may retain its old choice until synchronization resumes.
No recommendation notification scheduler exists; none was added or scheduled.
Existing media-playback notifications are a separate feature and were not altered.

**B02-D status: local automated/artifact validation complete; live/server acceptance
incomplete. B02 as a whole must not be described as production-ready.**
