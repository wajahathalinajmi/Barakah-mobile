# Barakah mobile

Barakah is a React Native and Expo app. See the [design specification and HTML references](docs/design/DESIGN.md).

## Setup and checks

Use Node 24 and pnpm 11.25 with the committed lockfile. The repository uses a short dependency store path on Windows. Override it on Linux or macOS.

```sh
pnpm install --frozen-lockfile --ignore-scripts --virtual-store-dir=node_modules/.pnpm
pnpm typecheck
TZ=Asia/Kolkata pnpm test
```

On Windows use the repository's configured store and set `$env:TZ = 'Asia/Kolkata'` before running Jest. The GitHub Actions test job uses the same timezone.

## Android

Use JDK 21 and the Android SDK, CMake and NDK versions requested by Expo prebuild. Configure `JAVA_HOME` and `ANDROID_HOME`. Generate the Android host with `pnpm exec expo prebuild --platform android --no-install`. Retain the tracked native source in `modules/barakah-quran-text/`. Root `android/` is generated.

Use `pnpm start` for Metro and Fast Refresh with the development host. `pnpm android:dev` builds or runs the Android development host and can install on a connected device. Use Wi-Fi debugging for phone checks. Run the existing **Cloud tests and Android QA** workflow with Android enabled for a staging review APK. Keep signing keys and staging credentials out of the repository.

See the [Android development guide](docs/ANDROID_DEVELOPMENT.md) for the local Fast Refresh and pixel comparison workflow.

## Content and data

The client uses Supabase with owner-scoped tracker data, SecureStore for auth tokens and SQLite for the tracker cache. Keep owner RLS and the deployed sync contract intact. Verify schema and RPC compatibility before deployment. Password recovery uses `barakah://reset-password` as an allowed redirect.

Quran content, recitation, Tafsir and prayer lookups can require network access. The current Hadith collection browser links to Sunnah.com. The bundled Seen-Arabic Adhkar source is MIT-licensed. The OpenDua Hisn al-Muslim v0.0.4 catalog is CC BY 4.0 and carries grading-review caveats. Keep attribution and license files with source data, fonts and artwork. Preserve native Arabic and source data when changing presentation.
