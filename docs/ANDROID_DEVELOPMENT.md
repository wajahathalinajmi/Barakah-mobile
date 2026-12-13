# Android development and visual QA

## Why a UI edit took so long

The GitHub Actions QA job builds a standalone release APK. It runs the tests, generates the Android host, builds ARM64 C++ and Kotlin modules, bundles JS and assets, runs R8 and Android release lint, then packages and uploads the APK. This is the right path for a review APK. An edit to a React Native screen can go straight to an installed debug host through Metro.

Observed baselines for Gate 01 were 27m 52s for Cloud Gradle assembly and 16m 13s for the staging GitHub Actions Android job. A warm Metro session served an Android bundle containing a one-line TSX edit in 0.65s in Cloud. That measures save-to-bundle response and excludes phone rendering. These timings cover different environments and stages. Record an edit-to-device baseline on the same phone and workstation before comparing speedups.

## Set up a local development host once

Use the local checkout, Node 24, pnpm 11.25, JDK 21 with JDK 17 available to Gradle, and the SDK packages required by the generated host. On Linux and macOS, override the Windows virtual store with `--virtual-store-dir=node_modules/.pnpm` when installing. Use frozen installs with lifecycle scripts disabled, as described in the README.

Set the staging Supabase URL and its publishable key in your local Expo environment. Use a staging account. Keep the production and review APKs separate from development.

Generate the Android host with `BARAKAH_LOCAL_DEV=1` set for `pnpm exec expo prebuild --platform android --no-install` in your shell. In PowerShell use `$env:BARAKAH_LOCAL_DEV = '1'` before the command and `Remove-Item Env:BARAKAH_LOCAL_DEV` afterward. In Bash prefix just the command with `BARAKAH_LOCAL_DEV=1`. Use a checkout dedicated to development if it already contains a generated Android host for another package. The local host uses package `com.barakah.spiritualtracker.dev` and permits HTTP for Metro over the local network.

Run `pnpm android:dev:build` from the repository root. Install the generated `android/app/build/outputs/apk/debug/app-debug.apk` on the phone and open **Barakah Dev** from the launcher. Keep the same checkout, generated Android directory, and Gradle user home between builds. The command uses the Gradle daemon and build cache. It does not regenerate the native project, open Metro, or install an APK.

## Daily loop

Start `pnpm start --lan` once on your computer and leave it running. Connect the phone to the same trusted Wi-Fi. On the development build, use the React Native developer menu (shake the phone) and set the debug server host and port to the LAN IP and port printed by Metro. Reload once through the developer menu and leave Fast Refresh enabled. If the phone cannot reach Metro, check that the workstation firewall permits the Metro port from that local network.

Sign in normally. Open **More → Component playground** to exercise the sanctuary preview in either theme. Edit a TSX component and confirm that it refreshes on the phone while Metro remains up. Keep the release QA previews available through their existing menu entries. The component playground is visible only in development.

Use Metro for JS, styles, and Metro-managed assets. Restart Metro if its configuration or environment changes. Rebuild the native host when dependencies add or change native code, Android manifests or resources change, or Java, Kotlin, C++ or native build settings change. Regenerate the host only when config or plugins that generate native files change. Build distributable review APKs in GitHub Actions.

## Pixel checks

Pair the phone to the workstation via Android Wireless debugging. After navigating to a settled state by tapping through the app, use its Wi-Fi serial from `adb devices`:

```sh
python scripts/visual-qa.py capture --serial PHONE_SERIAL /path/to/candidate.png
python scripts/visual-qa.py compare /path/to/approved.png /path/to/candidate.png /path/to/results
```

Comparison needs Pillow in the Python environment. Capture uses Python's standard library and ADB. The comparator emits side-by-side, overlay, and highlighted diff PNGs. Exit status 0 means exact equality, 1 means pixel differences, and 2 means a capture or comparison error. Images must have the same native resolution. Use `--ignore LEFT TOP RIGHT BOTTOM` only for agreed dynamic regions and keep the original PNGs. Approve reference images independently. Use recordings and on-device interaction checks for motion, touch bounds, and haptics.

## Benchmark on the physical phone

Record the host, phone model, commit, and warm or cold cache state. Repeat each case three times where practical and record the median and range:

1. Baseline release path: measure from a representative TSX edit to the changed screen visible on the phone. Record CI queue, build, download, install, and launch separately.
2. Fast Refresh: make and revert the same TSX edit with the debug host installed and Metro running. Time from save to the changed screen visible. Confirm no Gradle command ran.
3. Native path: time a no-change debug build and a representative native edit with `pnpm android:dev:build`. Record Gradle's executed, up-to-date, and cache-hit task counts. Restore the edit after the check.

Validate the same light and dark screens against approved PNGs and smoke-test native Quran rendering, audio, and haptics on the phone. Do not infer physical-device results from Metro startup, package assembly, or CI alone.
