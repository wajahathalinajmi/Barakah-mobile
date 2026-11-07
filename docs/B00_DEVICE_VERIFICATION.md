# B00 live device and visual baseline — 2026-10-25

## Outcome

The previously pending reference-registration and connected-device baseline checks
are complete. The approved images are now immutable reference files identified by
SHA-256 in VISUAL_REFERENCE.json. **The current Home is not visually conformant.**
Registering the reference does not mean the implementation passed visual approval.
No application feature, layout, font, theme token or business rule was changed.

## Artifact and device

- Samsung SM-F741B, 1080×2640 physical pixels, 480 dpi: 360×880 dp, font scale 1.0.
- Checked matching signing certificates before a successful in-place update.
- Installed APK hash equals the B00-tested artifact:
  `309433f4d49aabe5b15a5a4b8786d20ec9808e8811f5b6730d1341028769d3ea`.
- Cold start retained the authenticated session and visible historical records.
- No new Barakah crash was observed in the tested session. Historical crash-buffer
  entries on October 21/22 refer to scrollToIndex; they are not new test failures.
- Light mode was restored and the phone left on Home → Today.

## Live smoke evidence

| Check | Observation | Limit |
| --- | --- | --- |
| Home light/dark | Both themes render; top/middle/bottom screenshots captured | Visual mismatch with approved images |
| Midnight rollover | Open Home advanced from Oct 24 to Oct 25; today has separate empty counts/checklist | One observed rollover, not all timezone cases |
| Historical day | Oct 24 still shows two counted records; returning to Today leaves them on the older day | No deletion/increment actions tested on real records |
| Daily content | Oct 24 Hadith 6018/reflection and Oct 25 Hadith 6502/different reflection display by selected date | Finite existing rotation; no new authenticity review |
| Navigation | All five tabs open; Home → Manage habits reaches the Habits screen | Not an exhaustive route/deep-link audit |
| Reselect | Home, Learn, Quran and Profile active surfaces return to top; Analytics remains selected under Profile | Rewards opens, but long-scroll reselect not separately exercised |
| Learn | Hadith choices, morning/evening/prophetic modes, one Dua chapter/detail, Notes editor open | No book-link navigation, CRUD, counting or playback |
| Quran | Verse reader, Uthmani and Tajweed samples render Arabic; no obvious detached-letter corruption in inspected samples | Not all pages/words; no scholarly text/tajweed certification |
| Tafsir | Commentary loads; reading area fills screen beneath back bar; full passage scrolls to source footer | One sampled indexed passage, not every ayah |
| Rewards/Profile | Rewards opens; Profile and spiritual Analytics render | No social share, export or auth mutation |

## Appearance comparison

Original references are 768×1404 raster mockups with an illustrated phone frame.
The live phone is a different viewport. I inspected original files and normalized
approximately cropped reference frames to 360px width beside the live 360dp view.
This supports layout comparison; a global pixel-difference percentage would be
misleading because data, frame geometry, gradients and system chrome differ.
Bounds and approximate dimensions are in B00_VISUAL_METRICS.json.

| Element | Approved reference, both themes | Current app | Result |
| --- | --- | --- | --- |
| Header | Compact date/Hijri, center geometric streak badge, location/profile | Separate YOUR SPACE bar/date/home button; no matching composition | Different |
| Greeting/name | Smaller greeting with a larger serif-style name treatment | Large sans-serif combined greeting/name block | Different hierarchy/type treatment |
| Background | Warm ivory or deep atmospheric forest, restrained ornamental corners | Predominantly flat neutral ivory/forest panels | Related palette, different surfaces/art |
| Streak | Small header badge | Wide separate banner with large decoration and text | Different scale/placement |
| Next prayer | Illustrated mosque card, prayer/time/countdown/action | No corresponding contextual card | Absent |
| Timetable | Compact six-column strip with current-prayer highlight | Two rows of three tiles later in the page | Different placement/density |
| Intentions | One enclosing card; progress before compact rows | Separate header, tall standalone rows, progress/donut below | Different grouping/order |
| Row size | Roughly 42dp after reference normalization | Measured 70dp habit row | About 1.7× taller |
| Quran continuation | Compact horizontal book card; right Resume/bookmark | Larger card, geometric icon, Resume below text | Different |
| Dhikr continuation | Matching compact horizontal card | Large counter/editor and separate dated history | No equivalent compact card |
| Hadith | Compact preview with integrated heading/icon/actions | Separate heading and larger quote/source panel | Different composition |
| Reflection | Compact preview with integrated heading/icon/action | Separate heading and nested note panel | Different composition |
| Icons | Consistent outline book/beads/trophy/profile vocabulary | Several Unicode/geometric substitutes | Different |
| Bottom panel | Five destinations, compact selected tile | Same five destinations; selected tiles stay inside screen | Structure matches; icon/style differences |
| Vertical density | Main composition visible together in reference | Requires multiple scroll positions | Substantially different |

The footer's measured Home/Profile highlight edges are within 8–352dp on a 360dp
screen. The earlier overhang is not reproduced at this viewport. This does not
prove behavior at larger font sizes or other safe-area configurations.

## Reference contract and follow-up

The reference supplies appearance, not fixed production content. Do not hardcode
its user, prayer times, count, calendar/Hijri labels or Hadith. Preserve real
date-scoped history and rotating daily content. The raster's weekday label is
illustrative, not an authoritative calendar specification. Exact font names,
vector art and source layout constraints cannot be recovered reliably from PNGs.

B04 should map these approved pixels to existing components and semantic tokens,
with a focused review of each Home section. The source files likely involved are
HomeScreen.tsx, HomeComponents.tsx, DailyTasbeeh.tsx, WebsiteUI.tsx, colors.ts and
the existing tab layout. Any new mosque/art asset needs an approved usable source;
do not substitute the unrelated existing mosque icon and claim an exact match.
Implement contextual timing logic under its planned service/domain task, not as
hardcoded UI text. Preserve the full existing tasbeeh functionality while deciding
where its compact continuation opens it. B00 does not implement that redesign.

## Evidence, privacy and remaining work

- Approved PNGs: docs/design-reference/home-{light,dark}-approved.png.
- Raw screenshots/XML/comparison sheets: ignored docs/b00-device-private/.
  These contain account information and are intentionally absent from source ZIPs.
- Machine-readable result: B00_VALIDATION.json; reference hashes: VISUAL_REFERENCE.json.
- The prior 71 mobile / 23 web test results remain dated Oct 24. No app source
  changed in this follow-up, so no new build/test run was needed for documentation.
- Full accessibility, all devices, offline sync, RLS, auth flows and every content
  entry remain outside this smoke check. B01 and B03 risks remain unchanged.
- Git source remains staged locally. No commit, remote publication or deployment
  was performed; commit/remote backup remains a separate authorization gate.
