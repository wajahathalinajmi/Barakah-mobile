# Barakah mobile

Existing React Native / Expo application, maintained in Downloads outside OneDrive.
The separate website and legacy Java Android app remain in the original workspace.
Do not edit that legacy Android folder when working on this app.

## Setup

Use the versions resolved by `pnpm-lock.yaml`; do not upgrade frameworks as setup.
The validated baseline uses Node 24.19.0 and pnpm 11.25.0. Other toolchain versions have not been validated. Run:

```powershell
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm test
```

`pnpm-workspace.yaml` currently places the project-specific dependency store at `C:/bm-p` to shorten
Windows native paths. That is a machine constraint, not portable cross-platform
configuration. Do not copy node_modules between machines. The allowBuilds entries currently contain placeholder strings; this baseline disables lifecycle scripts explicitly. Review that policy in B03 before enabling install scripts.

## Android

Install JDK 21, Android SDK (platform 36, build tools required by generated Gradle),
and the CMake/NDK versions requested by Expo prebuild. Set JAVA_HOME and ANDROID_HOME
to your installed locations. Preserve the existing local signing key for updates.

```powershell
pnpm exec expo prebuild --platform android --no-install
```

This generates `android/` and applies `plugins/withWindowsNativeBuildFixes.js`.
The custom source module under `modules/barakah-quran-text/` MUST be retained;
only the root generated host and module build output are ignored.

`pnpm android` does NOT prebuild first: it reads generated local.properties and
gradle.properties, builds an offline arm64 release, then installs and launches on
the connected device. `pnpm android:dev` uses Expo run:android and Metro instead.
Neither command is a build-only check. For build only, from generated android/:

```powershell
.\gradlew.bat :app:assembleRelease --offline --max-workers=1 -PreactNativeArchitectures=arm64-v8a -x lintVitalRelease
```

Use the correct JDK/SDK environment first. A first build needs downloaded Gradle,
Maven and SDK dependencies, so offline mode only works after those are cached.
The existing plugin uses C:/_g aliases and C:/_c/barakah staging; avoid concurrent
builds from different copies. Release currently uses a local debug signing key,
versionCode 1 and skips release lint in the convenience script. These are known
B03 delivery issues, not a production release pipeline. Do not distribute keys.

## Routes and source

Five tabs: Home, Qurâ€™an, Learn, Rewards, Profile. Habits is a separate root route
opened from Home; analytics is nested inside Profile. Home has no Learn tile.
Reselecting a tab scrolls its active surface to top without discarding its nested
selection. Long reading surfaces also expose a Back to top control.

- `app/`: Expo Router routes; Quran route still contains controller logic.
- `src/features/`: Home, Quran, Habits, Learn, Rewards and Profile components.
- `src/components/`: shared layout, controls, theme adapters and scrolling.
- `src/services/`: Supabase, JSON tracker sync, SQLite and prayer requests.
- `src/state/AppProvider.tsx`: session, hydration and persistence coordination.
- `modules/`: native joined Arabic rendering and milestone poster generation.
- `plugins/`: reproducible generated-native Windows fixes.
- `assets/`: fonts, illustrations and sourced content with attribution files.

## Data and content

Same Supabase project and existing `public.user_tracker_data` owner row as web.
`.env.example` contains public configuration only. Auth tokens use SecureStore;
tracker JSON is cached in SQLite (not a claim of encrypted journal storage).
Keep owner RLS enabled. Never add service-role credentials to client configuration.
Password recovery needs `barakah://reset-password` in the Auth redirect allowlist.
No schema or production configuration changes are part of B00.

Quran text/translation/audio, indexed abridged Ibn Kathir and prayer APIs need
internet. Mushaf is paginated text, not a scanned facsimile. Hadith book choices
link to Sunnah.com; complete books are not bundled. Seen-Arabic adhkar is MIT;
OpenDua Hisn al-Muslim v0.0.4 is CC BY 4.0 with pending grading-review caveats.
Do not invent missing meanings, timing, source grades or citations.

See docs/ARCHITECTURE.md, docs/B00_BASELINE.md and docs/VISUAL_REFERENCE.json.



Approved Home references and live baseline findings: docs/B00_DEVICE_VERIFICATION.md.

