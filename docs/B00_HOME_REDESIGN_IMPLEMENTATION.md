# B00-H — Approved Home implementation

Date: 2026-10-25.

**Status:** Android and web source implementations updated; automated checks and
local Android JavaScript export pass. Rendered web screenshots were compared with
both approved references. **Pixel-perfect parity is not verified. New native device
screenshots and manual Android accessibility checks remain pending.**

No APK was built or installed. No deployment, commit, production data write, Supabase
migration, signing change, recommendation engine or Spiritual Journey flag was made.

## 1. Reference inspection

Inspected both original PNGs in the active mobile project, plus VISUAL_REFERENCE.json:

- `C:/Users/wasif/Downloads/Barakah-mobile/docs/design-reference/home-light-approved.png`
- `C:/Users/wasif/Downloads/Barakah-mobile/docs/design-reference/home-dark-approved.png`
- `C:/Users/wasif/Downloads/Barakah-mobile/docs/VISUAL_REFERENCE.json`

Their SHA-256 hashes still match the registered approved references:

- Light: `f4f74dad2a0595019f0714d0a545c5df5147af206c8413ec1f9dabb4ef621f8e`.
- Dark: `813dac1e4c01ff67020c3fc53a85ba027bc2ccd99f177567239a9f8cd2f07275`.

Illustrative names, weekday/Hijri date, times, counts and quotations were not copied
into live state. Real account/date/provider values continue to populate Home.

## 2. Components and presentation

| Approved element | Implementation |
| --- | --- |
| Greeting/name/blessing | Transliteration, personalized name in editorial serif typography, short welcoming blessing. Existing DM Sans for supporting text; Home-only styling. |
| Small geometric streak badge | Reference-derived eight-point SVG outline, native PNG export, existing recorded-practice streak calculation. Removed oversized Home banner and its native component. No duplicate Home streak. |
| Corner ornaments | Restrained reference-derived vector geometric decoration, cropped at header/card boundaries to prevent horizontal overflow. |
| Atmospheric prayer card | Layered mosque silhouette with separate light/dark sky and foreground treatments; dynamic real next Salah, time and countdown. Missing source artwork limitation below. |
| Six-entry timetable | Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha retained; next Salah highlighted. Sunrise is informational and excluded from next-Salah selection. |
| Compact intentions | Single compact bordered panel, percentage bar and checkbox rows. Existing stable habit IDs/logs/save actions remain. Manage still opens existing Habits. |
| Quran continuation | Full-width horizontal card, saved Surah/Ayah and compact Resume action. Explicit handoff also works with an already-mounted reader. |
| Dhikr continuation | Separate full-width horizontal card below Quran. Shows selected day's saved counter/count. Tap the card to count; Resume opens the full existing controls in a sheet. |
| Hadith | Concise source-backed preview with reference, source link and Hadith collections navigation. Existing daily source selection retained. |
| Reflection | Compact existing daily authored prompt and Notes navigation. Full text retained rather than truncated to force mockup line counts. |
| Navigation | Exactly Home, Qur'an, Learn, Rewards, Profile. Native routes retained; web Habits is reached through Manage rather than a sixth tab/sidebar item. |

Light/dark values are scoped in native `homeTheme.ts` and web `home.css`.
Global theme tokens and unrelated screen palettes were not replaced. Native tab
presentation receives the Home treatment only while Home is focused. Web navigation
retains five destinations; other screen content/layouts remain unchanged.

Controls retain 44dp/px interactive areas. Resume's visible surface is compact
inside that hit area. Text/card heights can expand; no fixed overall screen height
forces content into the viewport. SafeAreaView and existing tab safe-area insets
protect Android system bars. Web uses safe-area padding and bottom scroll clearance.

### Preserved functions reached through compact controls

- Press the header date to browse days using Previous/Today/Next in a small sheet.
  This replaces the old conspicuous date-arrow row, retaining historical browsing
  without expanding the intentions panel. Future days remain disabled.
- Dhikr Resume opens counting, adding, saved-name suggestions, name deletion,
  removal/hiding and daily record deletion. Native reuses DailyTasbeeh unchanged.
- Web uses the existing native pure tasbeeh helpers through a generated module,
  keeping daily identity/deletion rules consistent. No new persistence layer.
- An empty day shows no prior day's total. Adding at zero creates that day's record.
  Selecting an older day does not move, reset or rewrite another day's counts.
- Hadith collection / Notes handoffs accept narrowly validated section parameters;
  repeated Home handoffs are distinguished from ordinary tab reselection.

## 3. Missing asset and faithful reconstruction approach

Repository inspection found small Learn line-art icons, **no standalone original
atmospheric mosque illustration or layered source from the mockup**. This was
reported before implementation.

`tools/generate-home-assets.cjs` authors a reference-derived skyline with domes,
minarets, layered silhouettes, horizon colour and separate light/dark treatments.
It also creates the eight-point frame, geometric ornaments and consistent line
icons. Editable SVG is the source; PNG exports let native Android use the built-in
Image component without a new SVG runtime dependency. Web uses the SVGs directly.
Existing DM Sans files and their OFL license were reused for Home web text.

This is **not the original illustration**. Minaret/dome shapes, atmospheric haze,
sky texture, glow and composition differ. No stock mosque image, emoji illustration,
new mockup or full-screen screenshot is substituted for functioning UI. Exact art
parity requires the original isolated artwork or approval of a more detailed asset
refinement. That limitation must remain visible during product review.

## 4. Files modified or added for B00-H

### Active React Native app — `C:/Users/wasif/Downloads/Barakah-mobile`

- `src/features/home/HomeScreen.tsx`: approved hierarchy, real display data, compact
  actions, date/counter sheets and existing state actions.
- `src/features/home/ApprovedHomeUI.tsx`: Home text/panels/icons/ornaments, compact
  Resume and image-backed surfaces using Image, not deprecated ImageBackground.
- `src/features/home/homeTheme.ts`: scoped theme values.
- `src/features/home/homeAssets.ts`: static native image references.
- `src/features/home/homePresentation.ts`: pure timetable/date/zone/countdown helpers;
  contains no recommendation, notification or persistence logic.
- `src/features/home/HomeComponents.tsx`: removed obsolete StreakBanner component;
  existing shared helpers used by the counter controls remain.
- `src/services/prayerTimes.ts`: retain date/provider timezone and validate actual
  six-entry timing strings before displaying them.
- `app/(tabs)/_layout.tsx`: Home-only reference icons/colours; five routes unchanged.
- `app/(tabs)/quran.tsx`: narrow explicit Resume intent for mounted reader state;
  Quran rendering, Arabic shaping, editions, audio and bookmarks unchanged.
- `src/features/learn/LearnScreen.tsx`: validated Hadith/Notes entry handoffs only;
  nested content implementations unchanged.
- `assets/home/`: source SVGs and PNG exports.
- `tests/approvedHome.test.tsx`, `tests/homePresentation.test.ts`,
  `tests/prayerTimes.test.ts`: new mounted, display/time and service-shape regressions.
- `docs/VISUAL_REFERENCE.json`: implementation/verification status; original references
  and approval hashes retained. This report is also copied alongside the mobile app.

### Website — `C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker`

- `app.js`: delegate Home presentation, bind existing state/save/navigation actions,
  update current date after midnight, remove the old Home banner/layout.
- `home-view.js`: Home HTML, counter/date sheets, scoped render lifecycle and requests.
- `home.css`: scoped Home styles/responsiveness, local font, five-item navigation.
- `home-data.js`: generated native display/counter helpers; do not hand-edit.
- `spiritual.js`: expose existing daily Hadith selection and validated prayer service
  adapter; remove superseded old Home renderer.
- `index.html`: load Home stylesheet and modules before authenticated app bootstrap.
- `assets/home/` including `fonts/`: editable artwork, exports and existing licensed fonts.
- `tools/{generate-home-assets,build-home-data,home-visual-check,compare-home-reference}.cjs`:
  local generation/fixture browser/comparison utilities, no app runtime dependencies.
- `tests/approved-home.test.cjs`, `tests/learn-navigation.test.cjs`,
  `tests/spiritual-reader.test.cjs`: new/preserved behavior and updated layout contracts.
- `docs/home-redesign-evidence/`: synthetic screenshots, comparison sheets and JSON results.
- This implementation report.

Existing unrelated working-tree/B01 changes were preserved. No AGENTS.md, package
dependencies, schema, auth client or B01 writer implementation was changed by B00-H.

## 5. Narrow compatibility fixes found during validation

1. Setting the document's current-view marker caused the web's generic `[data-view]`
   binding to attach a click handler to the HTML root. Bubbling clicks rerendered
   forms before submission. The binding now explicitly excludes the root.
2. Legacy web Learn normalization discarded zero-count daily records. It now retains
   valid zero-count records so opening Learn cannot erase a freshly added Home counter.
   A regression demonstrates preservation. Daily deletion remains an explicit action.
3. Background prayer/clock refreshes defer full DOM replacement while the counter
   sheet is open, so input drafts are retained. The clock does not rebind form
   listeners on each tick. A fixture clock test waits 45 seconds and verifies one
   Add action produces exactly one save.
4. Repeated Home-to-Learn entry gets a navigation token; existing nested tab state is
   otherwise preserved. Quran gets a dedicated Resume intent rather than mutating
   bookmarks or inventing reading progress.
5. Native intention toggles read the current draft record instead of a captured
   render value, preserving rapid repeated taps. Mounted regression coverage reuses
   the same handler across multiple toggles.

## 6. Prayer correctness and fallback

AlAdhan remains the provider and existing city/country/calculation method remains
the input. No mockup time enters production application code.

The display helper validates calendar/time inputs and timezone conversion using
Intl round-trips. Ambiguous/nonexistent DST times and missing/invalid provider zones
produce no countdown. Current-day next-Salah selection uses actual instants, excludes
Sunrise and changes at the boundary. After Isha, tomorrow's Fajr requires an actual
dated tomorrow response, never today's time copied forward.

Historical Home shows its requested timetable without a live countdown. Missing
location, unavailable provider data or invalid timing shapes show a settings/retry
fallback and placeholder timetable values, not guessed times. Existing counts and
intentions do not imply that Salah was performed or missed.

The displayed Hijri date uses the platform's calculated Islamic calendar, labelled
as calculated for accessibility; it is not a claim of local moon-sighting authority.

## 7. Automated results against current source

| Validation | Actual result |
| --- | --- |
| Native TypeScript `tsc --noEmit` | Pass |
| Complete native Jest suite | **106 tests / 19 suites passed** |
| Website Node suite | **33 passed** |
| Existing isolated B01 SQL suite | **12 passed**, ephemeral fixtures only |
| Canonical B01 web-sync generation check | Pass; B01 logic unchanged |
| Home generated-helper parity check | Pass |
| Node syntax checks for Home/app modules | Pass |
| Local Android Expo/Hermes JS export | Pass, 1,887 modules / 88 assets, approximately 5.4MB bundle |
| Fixture browser matrix | **8 cases passed:** light/dark × 360/412/700/1440px |

Android export output is local at
`C:/Users/wasif/Downloads/Barakah-home-bundle-check`. Its `metadata.json` identifies the generated Hermes entry. This checks JavaScript/assets; it is
**not an APK build, native device run, release-signing validation or installation**.

Native tests cover the new hierarchy, both themes, six timetable entries, dated
habit/counter actions, date browsing, Quran/Hadith/Notes navigation, prayer boundaries,
tomorrow fallback, invalid data, DST and timezone midnight. Existing auth, content,
Quran and account-safe synchronization regression suites also pass.

Browser cases use a local fixture-only server and intercepted provider/auth responses.
They assert no document horizontal overflow, one badge/no old banner, equal-width
vertically stacked continuation cards, the expected countdown, five mobile tabs,
habit toggling, tap-to-count, adding, date isolation, Notes navigation and scrolling
the final reflection above the fixed navigation. They record zero page errors.
At 360px, a 150% text-size stress capture plus reduced-motion mode also passes the
document-overflow check. This is not a complete screen-reader or text-clipping audit.

Tools emitted inherited NO_COLOR/FORCE_COLOR notices during export and fontconfig
cache-directory warnings while rendering comparison labels. Commands completed
successfully; generated images were inspected. These were tooling notices, not an
application crash or a failed test. There are no currently failing executed tests.

## 8. Rendered screenshots and visual comparison

Evidence is in the website repository's `docs/home-redesign-evidence/`
(`C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker/docs/home-redesign-evidence`):

- `home-{light,dark}-{360,412,700,1440}.png`: fixed-data full-page browser captures.
- Corresponding `*-bottom.png`: final section scrolled above bottom navigation.
- `home-{light,dark}-360-large-text.png`: text-size stress captures.
- `comparison-light.png`, `comparison-dark.png`: approved mockup beside rendered web.
- `web-validation.json`: viewport, actual card bounds, countdown and page-error results.
- `COMPARISON.md`: normalization method and limits.

The approved image's phone bounds were approximately cropped and normalized to
360px width; current web content was not stretched to force matching heights.
Mockup system chrome, raster lighting, illustrative content and font rendering
differ, so no pixel-error score or pixel-perfect claim is made. A fixed bottom bar
appears at the initial viewport position in full-page screenshots; separate bottom
captures and assertions verify that lower content can scroll fully above it.

### Known visual differences

- Mosque skyline/sky texture/glow are reconstructed, not the original artwork.
- Editorial system serif and font rasterization differ from the mockup; the original
  editorial font was not supplied as an isolated approved asset.
- Eight-point frame, line icons and geometric ornaments follow the reference but
  are newly authored vector paths, not extracted original paths.
- Control hit areas, real text wrapping, calculated dates and preserved full
  reflection copy affect panel heights and cumulative vertical spacing.
- The rendered prayer card and several sections remain taller than the normalized
  mockup; the document is scrollable. This difference is visible in comparison sheets.
- Web system status-bar appearance cannot duplicate Android/iOS mockup chrome.
- Desktop uses a centred single content column with stacked cards, preserving the
  hierarchy; there is no approved separate desktop screenshot for exact comparison.
- **Native Android visual parity has not been measured for this implementation.**

## 9. Remaining manual/release validation

Before calling visual parity verified:

1. Review the supplied web comparisons and the reconstructed-art limitation.
2. After separate installation authorization, capture the new native Home on the
   Galaxy Z Flip 6 / 360×880dp baseline, larger phones and both themes.
3. Check actual Android font scales, TalkBack order/actions, modal focus/back behavior,
   cutouts/status/navigation insets, fold/unfold and soft-keyboard interaction.
4. Validate live location/provider timezone and countdown around prayer/midnight
   boundaries without editing real practice records for test purposes.
5. Exercise real authenticated cross-device resume/count persistence only after B01's
   separately approved server cutover. Local mocked tests do not prove live Supabase.
6. Review repeated Quran/Hadith/Notes handoffs and source links on actual devices.

No test account was signed into production, no user's records were erased, and
no existing APK was replaced. B02-A remains unstarted and requires separate approval.

## Artwork refinement follow-up — 2026-10-25

The supplied artwork package has now been incorporated into shared SVG/PNG layers
and scoped Home spacing in both applications. See
[B00_HOME_ARTWORK_REFINEMENT.md](B00_HOME_ARTWORK_REFINEMENT.md) for the current
107-native / 35-web / 12-local-database test results, three-column visual evidence,
asset manifest and remaining limitations. Native screenshots remain pending;
pixel-perfect parity has not been verified.

## Connected-device validation

See [B00_HOME_DEVICE_VERIFICATION.md](B00_HOME_DEVICE_VERIFICATION.md) for the
subsequently authorized installation and actual light/dark Samsung screenshots.
Pixel-perfect parity remains unclaimed. Production B01 synchronization is inactive.
