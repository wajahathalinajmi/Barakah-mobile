# Practice card — Android staging device procedure

Documentation only: no commands below were executed on a device or used to build/install in this iteration. Obtain build/install/device authorization before following them. Use a synthetic staging account; never a personal production account. Preserve production Barakah and all pending edits.

## Identity and Journey preparation

Source: scripts/ci/prepare.cjs. It requires CI=true. With --android it requires exactly https://hskfztwamaogkvlmzxbf.supabase.co and a staging publishable key, then changes ONLY the build copy to:

- name Barakah STAGING
- Android package com.barakah.spiritualtracker.cloudqa
- scheme barakah-cloud-qa
- versionCode 10000 + GITHUB_RUN_NUMBER (or 1)

BARAKAH_STAGING_JOURNEY=true replaces the canonical literal policy off / developmentOverride false with eligible-users / false in the build COPY. This does NOT grant just one account: every valid authenticated staging session is eligible; each user's saved Contextual suggestions opt-in is still required. To test with one account, sign in only to the designated synthetic account and opt in only there. No account metadata, signing keys or production flags need editing. A genuine server-attested one-account allowlist is not created by this mechanism. Canonical source policy remains OFF.

Never run prepare.cjs in the active production-source checkout. It writes pnpm-workspace.yaml, app.json and the staging build's featureFlags.ts. Do not copy its outputs back or commit credentials.

## Build-only preparation (future authorized run)

Use a new empty disposable build-copy directory outside OneDrive. These commands copy the current source including uncommitted Practice files; a plain clone of an older commit would omit them. Refuse to overwrite a nonempty build directory. Import the approved staging-only public environment into this process from its protected operator store; do not echo keys or copy production .env files.

```powershell
$practiceSource = 'C:\Users\wasif\Downloads\Barakah-mobile'
$practiceBuild = Join-Path $env:TEMP 'Barakah-Practice-Evidence'
if (Test-Path -LiteralPath $practiceBuild) { throw 'Use a fresh empty staging build directory.' }
New-Item -ItemType Directory -Path $practiceBuild | Out-Null
robocopy $practiceSource $practiceBuild /E /XD .git node_modules android .expo /XF .env .env.*
# Robocopy success codes are 0..7; abort on >=8.
if ($LASTEXITCODE -ge 8) { throw 'Source copy failed.' }
Set-Location $practiceBuild
$env:CI = 'true'
$env:BARAKAH_STAGING_JOURNEY = 'true'
# EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
# must already contain approved STAGING values in this process.
node scripts/ci/prepare.cjs --android
if ($LASTEXITCODE -ne 0) { throw 'Staging preparation failed.' }
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm exec expo prebuild --platform android --no-install
# Inspect generated android/gradle.properties and local SDK/JDK paths.
# Use the established repository JDK/SDK setup; do not guess Java paths.
.\android\gradlew.bat -p android :app:assembleRelease -PreactNativeArchitectures=arm64-v8a --max-workers=1 --no-daemon
```

Expected artifact: android/app/build/outputs/apk/release/app-release.apk. Inspect before any installation:

```powershell
apkanalyzer manifest application-id android/app/build/outputs/apk/release/app-release.apk
apksigner verify --verbose --print-certs android/app/build/outputs/apk/release/app-release.apk
Get-FileHash android/app/build/outputs/apk/release/app-release.apk -Algorithm SHA256
```

Package MUST be com.barakah.spiritualtracker.cloudqa, never com.barakah.spiritualtracker. Verify the embedded bundle targets staging only, includes reviewed current source, contains no service-role credentials and keeps draft production gates. Record version and signature. If updating an existing cloudqa installation, the signer must match it; do not uninstall or clear data to bypass a mismatch. SQLite's filename is currently barakah.db; the distinct Android application sandbox isolates it from production. prepare.cjs does not rename SQLite or claim to do so.

## USB installation and launch (only after separate authorization)

```powershell
adb devices -l
adb shell pm list packages com.barakah.spiritualtracker
adb install -r android/app/build/outputs/apk/release/app-release.apk
adb shell am force-stop com.barakah.spiritualtracker.cloudqa
# Start a capture before launch, in another PowerShell terminal:
adb logcat -v time '*:E' | Out-File -Encoding utf8 practice-startup-errors.log
# Then launch:
adb shell monkey -p com.barakah.spiritualtracker.cloudqa -c android.intent.category.LAUNCHER 1
```

Do not open production storage, uninstall production, clear SQLite or export spiritual records. Capture only synthetic test data. Test logs must be inspected/redacted before sharing; no new worship logging is implemented by this feature.

## Enable the window

Sign in to the synthetic staging account. Profile -> Spiritual journey -> Contextual suggestions ON. In Practice windows enable Morning and/or Evening (both default OFF). Link an existing synthetic intention only after reading the visible consent sentence. Expand What does this affect? if desired; accepting the link is a separate action. Optional Show Quran resume in this card defaults OFF. Production identity has no Practice group while real reviews are draft.

## RAM-only time evidence

Open the new sibling evidence route (no Home debug controls):

```powershell
adb shell am start -a android.intent.action.VIEW -d 'barakah-cloud-qa://practice-evidence' -p com.barakah.spiritualtracker.cloudqa
```

The control exists only for a recognized staging identity with the existing Journey eligibility AND saved opt-in active. It is absent in production and unknown identities. It is labelled Test time - not real prayer times. It stores no tracker data; it is owner-bound RAM, lost on process restart. No real prayer card/schedule, B02 engine time, system clock or provider response is changed.

Enter an explicit ISO now with offset, the corresponding YYYY-MM-DD, IANA timezone and seven plain HH:mm values. All values must be synthetic and labelled as such. No default prayer times are supplied by the control. The instant is frozen until you apply another value; it does not advance with wall time.

For a reproducible SYNTHETIC fixture only, use date 2026-11-09, Asia/Kolkata, and Fajr 05:00, Sunrise 07:00, Dhuhr 12:00, Asr 15:00, Sunset 18:00, Maghrib 18:00, Isha 20:00. These are test data, not real prayer times or religious timing advice.

- 2026-11-09T04:59:59+05:30: morning upcoming, no Home practice card.
- 2026-11-09T05:00:00+05:30: morning active if enabled.
- 2026-11-09T06:59:59+05:30: morning still active.
- 2026-11-09T07:00:00+05:30: morning ended, hide.
- 2026-11-09T15:00:00+05:30: evening active if enabled.
- 2026-11-09T17:59:59+05:30: evening still active.
- 2026-11-09T18:00:00+05:30: evening ended, hide.

Apply test time and read the evaluated window statuses. Return to Home to inspect the matching labelled preview. Because the authorization forbids override-related tracker writes, Start/confirmation/Undo/dismissal/Quran actions are disabled during synthetic preview and direct command calls are also blocked. This is an intentional safety boundary, not a confirmation test. Clear test time before interaction/persistence tests. Switching accounts or disabling eligibility makes the override unavailable; process restart clears it.

To test saved Done/Undo, navigation and offline synchronization, use the real current active core window after clearing test time, with a valid already-fetched schedule and synthetic account. If no real core window is currently active, those checks remain PENDING until it is; do not alter system time or persist synthetic confirmations to force a pass.

## Runtime checklist

- [ ] Card only in an active enabled core window; upcoming/ended/disabled hide it.
- [ ] Draft - not yet reviewed is visible. Real reviews remain draft.
- [ ] With test time CLEARED, Start opens matching morning/evening collection.
- [ ] Practice entry hides inferred completed tally, progress ring/bar and virtue field; source text/count/translation retained. Direct Learn remains unchanged.
- [ ] Mark as done opens inline confirm; Cancel writes nothing; double tap creates one command.
- [ ] Linked flow defaults Done only; Done and update intention requires explicit choice. Consent sentence always visible; longer explanation collapsed initially.
- [ ] Already-done intention records wroteLog=false; no automatic completion from counts or opening.
- [ ] Undo leaves intention as it was, including the explanatory copy where wroteLog=true.
- [ ] Old Home adhkar suggestion disappears only while the Practice card is showing; personal counter data remains.
- [ ] Continue label reflects relevant collection counts without showing counts or confirming.
- [ ] Quran row hidden by default/no saved position; Resume uses existing handler and never confirms.
- [ ] Check 1.0, 1.3, 2.0 font scales at 360- and 412-class widths: wrapping/scrolling, no clipping/shrinking.
- [ ] TalkBack reads title, draft/state, controls, expanded/collapsed state and confirmation/save result once per change, not per tick.
- [ ] Journey flag OFF: Home matches baseline; no Practice work/control/card, original Learn behavior.
- [ ] Test time CLEARED: airplane-mode explicit confirmation shows Waiting to sync; force restart retains pending work; reconnect syncs through existing B01 behavior. Never clear the queue to obtain success.
- [ ] Background/foreground, account switch and window expiry do not show another owner's context.

## Screenshot evidence (synthetic data only)

Capture light/dark active preview, no-card upcoming/end, evidence screen with synthetic label/status, unlinked confirm, linked consent collapsed/expanded, Done, Undo note, Practice Learn source/count (no tally/bar/virtue), direct Learn baseline, settings link consent, optional Quran row, flag-off Home, and offline Waiting to sync then acknowledged state. Include 1.0/1.3/2.0 scaled screens and TalkBack observations separately. Record package/version/hash, viewport, font scale, theme, real-vs-test mode and timestamp.

```powershell
adb shell screencap -p /sdcard/practice-evidence.png
adb pull /sdcard/practice-evidence.png .\practice-evidence.png
```

Repeat with distinct descriptive filenames. Do not pipe binary screenshot output through Windows PowerShell. No screenshots or device validation have been produced by this iteration.
