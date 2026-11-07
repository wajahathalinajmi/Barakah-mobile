# Quran appearance update — 22 October 2026

## Reference and device

Compared the live website at https://barakah.wajahathalinajmi.workers.dev/ in its responsive mobile layout, including a Chrome viewport set to 360 CSS pixels. Inspected its actual reader styles and measured toolbar, script selector, typography, paper, metadata, and theme colors.

Inspected the installed standalone Android release on the connected phone: 1080 × 2640 physical pixels, density 480, corresponding to a 360 dp layout width. Used the main display explicitly for final captures. Both light and dark appearances were checked. Restored dark appearance, Tajweed Mushaf, page 13.

## Changes

- Replaced the generic reader controls with a compact search field, adjoining mode buttons, a themed Script dropdown, and a themed page dropdown. Saved ayahs appears under the heading in verse mode, as on the website.
- Matched reader margins, panel corners, page paper colors, inset border, edition heading, and Juz/ayah-range strip. Kept Previous and Next visible with the page selector between them.
- Bundled DM Sans, Manrope, and Noto Naskh Arabic with their open font licenses. Font loading is local and does not depend on a font network request.
- Rendered Arabic as complete words in a right-to-left wrapping layout. Each word retains its internal source Tajweed spans. Added consistent space between words and kept English translations left aligned. This fixes the clipped words observed in the first live pass.
- Kept a stable word index across color boundaries inside a single word.
- Matched search ranking more closely to the website and added transposition tolerance. Fixed the live failure where “Fatiha” did not find the source's “Al-Faatiha.”
- Added a dedicated, fully scrollable Tafsir page. A long ayah no longer consumes a fixed panel above an independently constrained commentary list.
- Added a safe saved-ayah list jump, and allowed its initial target rows to be measured before the jump. The prior OS crash records identified the missing offscreen-index failure handler.
- Retained shared progress, bookmarks, audio source URLs, Quran content sources, and the installed account. No uninstall or app-data reset was performed.

## Modified code

- `app/(tabs)/quran.tsx`
- `src/features/quran/QuranToolbar.tsx`
- `src/features/quran/QuranSelect.tsx`
- `src/features/quran/QuranText.tsx`
- `src/features/quran/QuranAudioControls.tsx`
- `src/features/quran/QuranTafsir.tsx`
- `src/features/quran/useQuranColors.ts`
- `src/features/quran/readingWords.ts`
- `src/features/quran/surahSearch.ts`
- `assets/fonts/` — three font files and their licenses
- `tests/readingWords.test.ts`, `tests/surahSearch.test.ts`
- `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml` — font dependency, explicit missing test/type dependency metadata, root test-module lookup, and existing short Windows store configuration

The TypeScript configuration retains its original settings; temporary type-resolution experiments were removed.

## Verification

- TypeScript: passed on final source.
- Jest: six suites, 22 tests passed. Includes Arabic content preservation, word boundaries across Tajweed spans, blank input, partial names, English meanings, numeric surah lookup, and common misspellings.
- Final release build: successful; APK installed as an update and launched.
- Live search: typed “Fathia”; Al-Faatiha was offered first; selecting it loaded SURAH 001, The Opening, seven ayahs. Selection remained after the next app update.
- Live editions: Uthmani and Tajweed pages loaded with Juz 1 and Al-Baqara ayah ranges. Right swipe advanced page 13 (84–88) to page 14 (89–93); left swipe returned to page 13.
- Live page controls: Previous, selector, “of 604,” and Next fit within the phone width. Page dropdown opened with 13 selected and subsequent pages visible.
- Live Arabic: inspected short and longer verses in both themes. Whole words remain inside the reading area; Arabic is right aligned, English is left aligned, and source color spans remain visible.
- Live Tafsir: opened ayah 2:49 in light mode and 2:84 in dark mode; source commentary loaded, remained readable, and scrolled with the verse context.
- Live resume: force-stopped and reopened the final app; the saved ayah 2:84 was visible, with the process remaining alive. No new crash was recorded during final checks. Historical crash-buffer entries from previous builds remain in Android's OS log.

## Limits

Native Android and Chrome use different text and layout engines, so this is a close reproduction of the website's layout and design tokens, not proof that every rendered pixel is identical. The check covered the listed Quran states on this phone; it was not an exhaustive pass over all 604 pages or every Android display size. Full recitation playback and seeking were not part of the final manual pass.

No website deployment or Git commit was performed.
