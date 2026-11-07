# Quran rendering and Tafsir verification — 2026-10-22

## Changes
- modules/barakah-quran-text/: local Expo Android module using one native TextView with a single Arabic font and color-only spans. Includes the existing Noto Naskh font and its license. Preserves shaping across Tajweed color boundaries and supports word hit testing.
- src/features/quran/readingDocument.ts: builds continuous, unaltered Arabic text, UTF-16 color/word offsets, separate ayah markers, and measurement IDs.
- src/features/quran/QuranText.tsx: Android native view integration, content measurement, word selection, theme colors, and continuous paragraph layout.
- src/features/quran/QuranTafsir.tsx: full-screen modal with a compact Back bar. Title, ayah, translation, commentary, and source are in one full-height scrolling surface. Commentary typography is 14/25.
- tests/readingDocument.test.ts: four tests covering text preservation, offsets, combining marks, palette mapping, and markers.
- tests/quranTafsirLayout.test.tsx: two tests covering full-screen layout and a single scrolling reading surface.

## Automated results
- pnpm typecheck: passed.
- pnpm test --watch=false: 8 suites, 28 tests passed.
- Expo local-module autolinking and Kotlin compilation: passed.
- Standalone JavaScript bundling and Android release build: passed.
- Release APK installed as an update on the connected Samsung Galaxy Z Flip6; existing app data retained.

## Live device results
- Verse-by-verse Tajweed around Al-Baqara 2:83–85: connected letters across color boundaries; no fragmented word layout observed.
- Tapping an Arabic word in 2:84 showed Word 3 selected.
- Tafsir 2:84: commentary opens full screen. UI hierarchy confirms scroll bounds [0,265][1080,2595]. Scrolling moves the title and ayah out of view and leaves the commentary filling the available reading area below the Back bar.
- Tajweed Mushaf: right swipe changed Al-Baqara 89–93 to 94–101; left swipe returned to 89–93.
- Light and dark Tajweed screenshots inspected. Light Uthmani screenshot inspected. Text joining and theme contrast appeared correct in these samples.
- App process remained running; session-filtered AndroidRuntime and ReactNativeJS error logs were empty after these checks.

## Limits
- Sample pages and ayahs were checked, not every Quran page, device, font-scale setting, or Android version.
- Existing Quran, translation, Tajweed, and Ibn Kathir sources were retained. No religious text, rules, or audio timings were invented. This check does not independently authenticate the entire source corpus.
- Android is the verified target; the non-Android plain-text fallback was not tested on iOS.
- No website deployment or Git commit performed.
