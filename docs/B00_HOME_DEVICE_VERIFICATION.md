# B00-H — Connected Android installation and verification

Date: 2026-10-25. Device: Samsung Galaxy Z Flip 6 (SM-F741B).

## Result

The current standalone release APK was built and installed successfully with
`adb install -r`, preserving the app installation and existing sign-in/data.
Final installed update timestamp reported by Android: **2026-10-25 16:20:57**.
The app was left on **Today / Home / Dark appearance**.

### Artifact

- `C:/Users/wasif/Downloads/Barakah-mobile/android/app/build/outputs/apk/release/app-release.apk`
- Package `com.barakah.spiritualtracker`, version 1.0.0 / code 1.
- arm64-v8a; minimum SDK 24; target SDK 36.
- Size ~34.49 MiB.
- SHA-256 `641a9c7d8a0b98b6f7ea64809164b762e30b622bbcb8581978dc258b8b32ae08`.
- `apksigner verify` passed; existing signer retained (certificate SHA-256
  `37d1964f4c094fa8601b80a14b8faa143b31c0d89dad812d30e38dfa3f8f9911`).
- Embedded `assets/index.android.bundle`: 4,561,592 bytes, hash matches the current
  Gradle-generated bundle. App starts without Metro.

## Problems found and corrected

1. Initial release build failed on a >260-character path stored in
   `react-native-screens`' generated `.ninja_deps` file. Its current `build.ninja`
   already referenced the shorter `%USERPROFILE%/.gradle` cache, but the dependency
   log retained 704 old `Barakah-mobile/.gradle-home` references. Removed only that
   confirmed stale generated dependency log. No source directory, dependency tree,
   signing key, app data or complete Gradle cache was removed. Retry passed.
2. Live screenshots exposed a padded Home background that did not fill its card.
   The first attempted edge-only correction inherited React Native's asset size
   defaults and produced oversized imagery. This intermediate build was not accepted.
   The final correction explicitly clears intrinsic width/height while using all
   four absolute edges. **Final light/dark captures confirm the prayer artwork fills
   the card and the small badge remains contained.**

Application changes were limited to:
- `src/features/home/ApprovedHomeUI.tsx`: backdrop image sizing.
- `tests/approvedHome.test.tsx`: mounted regression assertion for absolute bounds
  and explicit clearing of intrinsic asset dimensions.

No B01 logic, religious content, auth, schema or unrelated screen implementation
was changed. Diagnostic helper: website `tools/barakah-device-check.py`; screen
capture and interaction refuse to operate when Barakah is not foreground.

## Validation actually performed

- TypeScript: passed.
- Native Jest after final correction: **107 tests / 19 suites passed**.
- Final release build: **BUILD SUCCESSFUL**, 438 tasks, 3m24s (after cache warm-up).
- Update installation: **Success**; package/signature checks passed.
- Existing sign-in, display name, three intentions and Quran position 2:127 remain
  visible. No habit was toggled and no dhikr count was added/incremented/deleted.
- Light and dark Home inspected live at 1080×2640, density 480 (360×880dp), font
  scale 1.0. No video overlay in final captures.
- Real prayer times, all six timetable entries and the updating countdown render.
- Quran, Learn, Rewards and Profile tabs open in navigation smoke checks.
- Home's date selector opens; previous day can be viewed; returned to Today.
- Dhikr Resume opens existing counter controls; closed without mutation.
- Hadith and reflection render; reflection can be scrolled above bottom navigation.
- Tapping the active Home tab returns to the top, confirmed by the day selector's
  original top bounds returning to [42,124]–[444,256].
- Recent final-process logs: **no matching fatal exception, JavaScript exception or
  development/bundle-connection error** during these checks. This is a smoke test,
  not a claim of crash-free operation under every condition.

## Important outstanding issue: server synchronization

The running app displays:

> Sync upgrade is not active on the server. Your edits remain on this device.

This confirms the previously documented B01 server rollout limitation. The app
preserves pending local edits, but **cross-device synchronization is not verified
or fully active in this installation**. No production migration/RPC/grant change
was applied. Activating the reviewed B01 server migration requires separate explicit
approval and its deployment/rollback checks. Do not hide this warning or discard
pending local work to make the verification appear successful.

Appearance was temporarily switched for the visual check and restored to the Dark
selection observed in Profile. No records were deleted or created for testing.

## Evidence and remaining visual limits

Real-account screenshots are kept outside the repository to avoid accidentally
publishing account details:

`C:/Users/wasif/.codex/visualizations/2026/10/13/01a135e6-9106-7871-ad40-289faf5c92ad/barakah-device-validation/`

Final evidence includes:
- `home-light-final.png`, `home-dark-final.png`.
- `home-dark-bottom-final.png`, `home-dark-returned-top.png`.
- `native-comparison-light.png`, `native-comparison-dark.png`.
- Matching accessibility-layout JSON captures (email text redacted).

Comparison images normalize card content width to 332px and retain actual account
content, system bars and different dates/counts. No live data was replaced with mockup
values. Longer real daily content and the sync warning add height; scrolling is
expected. **Pixel-perfect reference parity is not claimed.** Original artwork texture,
trace quality, font rasterization and content wrapping limitations in the artwork
report still apply. Native larger-font/TalkBack and other-device checks remain pending.

No website deployment, production migration or B02 work was performed.
