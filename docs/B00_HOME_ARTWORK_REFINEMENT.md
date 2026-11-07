# B00-H — Home artwork and visual fidelity refinement

Date: 2026-10-25

**Status:** shared artwork and scoped Home presentation updated in both applications.
Web screenshots compared with both approved screens. **Pixel-perfect parity is not
achieved or claimed. Native screenshot/device verification remains pending.**

No deployment, APK installation, production write, migration, B01 change, new
recommendation feature, dependency, signing change or global palette replacement.

## References and source limitations

Inspected the original light/dark Home images and the mobile
`docs/VISUAL_REFERENCE.json`, plus all 22 PNGs and README in the supplied ZIP.
The package is retained under `docs/design-reference/artwork/` in both projects.
The original approved screenshot hashes remain unchanged.

Several supplied light crops have offset coordinates: e.g. the badge crop contains
date text and some ornament crops contain empty background or controls. The full
approved light image was used to recover the intended bounds. Corrected crops and
inspection sheets are in `docs/home-refinement-evidence/`.

The package contains flattened images, not original source layers. No entire card
screenshot, UI text, count, button or background photograph was embedded in runtime
artwork. Visible gold line contours were extracted into editable SVG paths. Neutral
UI/background colours were excluded. Light versions reuse the corresponding traced
structure with the approved beige treatment. The badge was refined as a continuous
reference-measured scalloped outline. Mosque domes, projecting balconies, shafts,
arcades and finials were authored as SVG curves at measured reference coordinates;
sky, haze, illumination, depth and birds are separate vector treatments.

**Remaining limitation:** texture, subtle painted lighting, continuous strokes lost
in raster noise, and architecture occluded by controls cannot be recovered exactly.
The architectural reconstruction is closer in framing/proportions than the previous
simplified skyline, but remains a vector reconstruction. Original editable artwork
layers would be needed to remove these remaining differences. No AI-generated
alternative or unrelated stock imagery was used.

## Changed files

### Website repository

- `home-view.js`: decorative header atmosphere and small Quran bookmark indicator;
  existing data, handlers and B01 write ownership retained.
- `home.css`: theme-specific traced ornaments, new prayer artwork, compact geometry,
  small scalloped badge, inset circular visuals with 44px interactive targets,
  responsive prayer artwork height based on actual content width, and restrained
  continuation patterns. Styles remain Home-scoped.
- `assets/home/artwork/`: 18 editable SVGs, matching 3× PNG exports, manifest and
  ornament provenance. Old assets are retained for comparison; Home uses the new set.
- `tools/trace-home-ornaments.py`, `tools/refine-home-artwork.cjs`: reproducible asset
  generation and `--check` validation; no network access.
- `tools/home-visual-check.cjs`: configurable evidence output, approved sample
  Hadith/reflection in **test fixtures only**, viewport captures and section metrics.
- `tools/compare-home-refinement.py`: three-column comparisons, artwork enlargements,
  equal-content-width measurements.
- `tests/home-artwork.test.cjs`: export dimensions, transparency, source hashes,
  prohibition of embedded raster/UI text, shared native/web asset equality.
- This report, reference package and evidence files.

### Active mobile project: `C:/Users/wasif/Downloads/Barakah-mobile`

- `src/features/home/HomeScreen.tsx`: new themed artwork, compact header/intentions,
  stacked continuation spacing, decorative bookmark and responsive prayer minimum
  height. Existing hooks, state updates, selected dates and navigation retained.
- `src/features/home/ApprovedHomeUI.tsx`: themed ornament mapping, aspect-preserving
  images, compact panels, 32dp circular visuals inside 44dp interactive controls.
- `tests/approvedHome.test.tsx`: additional mounted decorative-art/accessibility test.
- Shared `assets/home/artwork/`, reference package, this report and visual manifest.

Legacy Java Android project was not changed.

## Asset inventory

All dimensions below are SVG logical pixels; matching PNGs are exported at **3×**.
Each name has `-light` and `-dark` variants. Source references and detailed crop bounds
are recorded in `ornament-provenance.json`; hashes are in `ASSET_MANIFEST.json`.

| Base filename | Dimensions | Transparency | Usage |
| --- | --- | --- | --- |
| `prayer` | 516 × 144 | Opaque | Composite atmospheric prayer artwork |
| `prayer-sky` | 516 × 144 | Opaque | Editable sky, haze, cloud and illumination layer |
| `prayer-architecture` | 516 × 144 | Transparent | Editable mosque silhouettes, balconies and windows |
| `header-atmosphere` | 196 × 111 | Transparent | Restrained skyline/crescent behind header |
| `header-left` | 91 × 172 | Transparent | Cropped upper-left floral/polygon ornament |
| `header-right` | 102 × 193 | Transparent | Cropped upper-right floral/polygon ornament |
| `quran-corner` | 56 × 65 | Transparent | Quran continuation bottom-right decoration |
| `dhikr-corner` | 56 × 64 | Transparent | Dhikr continuation bottom-right decoration |
| `badge-frame` | 95 × 97 | Transparent | Small outlined streak frame; numeral/text remain live |

Source geometry remains editable paths. Fine contour traces retain some raster
stepping at large enlargement; they are not clean original vector masters.
Decorations cannot receive input or screen-reader focus. Only used PNGs enter the
Android bundle; standalone source layers remain available for editing.

## Functional preservation

No prayer calculations, countdown rules, source data, auth code, Supabase settings,
B01 protocol, schema, counters, habit IDs or persistence code was changed in this
refinement. Mounted/browser regressions exercise intention completion, date-specific
counts, counter additions, saved Quran Resume, Hadith/Notes destinations and five-tab
navigation. All prayer entries remain provider-derived, with unavailable states
preserved. Daily Hadith/reflection rotation remains unchanged in production.

The comparison fixture supplies Wajahath Ali, one completed intention out of three,
Quran 2:127, SubhanAllah 48 and the reference six prayer times. The reference Hadith
and reflection are injected only by the local browser mock. Real runtime content is
never replaced with screenshot values. The real calendar correctly reports Saturday
24 October 2026 and calculated Hijri date, rather than the illustrative mockup labels.

## Validation results

- TypeScript `tsc --noEmit`: passed.
- Native Jest: **107 tests / 19 suites passed**.
- Website Node regression tests: **35 passed**, including two new artwork tests.
- Isolated B01 SQL/RLS/CAS regression tests: **12 passed** using local PGlite only.
- Canonical browser B01 protocol parity: passed.
- Generated Home helper parity: passed.
- Artwork generator `--check`: passed for all 18 SVG/PNG pairs.
- Browser interaction/visual checks: **8 cases passed**: light/dark × 360, 412, 700,
  1440px. Includes no horizontal overflow, stacked equal-width continuation cards,
  six-entry timetable, countdown, intentions, counters, date isolation and navigation.
- Both 360px themes also pass a 150% text/reduced-motion overflow check and preserve
  scrolling above navigation. This is a browser stress check, not TalkBack or native
  system-font-scale certification.
- Android Hermes JavaScript/asset export: passed; no APK built or installed.

An initial cold native run timed out mounting Home (105 passed, one failed); the
focused rerun and subsequent full runs pass. The new viewport-fit assertion also
caught a fractional-pixel reflection overlap; the spacing was corrected and rerun.
No failing final automated checks remain. Export emits harmless environment
NO_COLOR/FORCE_COLOR warnings.

## Visual comparison and density

Evidence: `docs/home-refinement-evidence/`.

- `comparison-light.png`, `comparison-dark.png`: approved / previous / refined.
- `closeup-{prayer,header-left,header-right,quran-corner,dhikr-corner,badge}-{theme}.png`:
  twelve enlarged three-column artwork comparisons.
- `refined/home-{theme}-{width}.png`, `*-viewport.png`, `*-bottom.png` and 150% text
  captures: actual local browser renders with synthetic data.
- `refined/web-validation.json`: measured section bounds and browser results.
- `component-measurements.json`: approved/reference versus rendered geometry.
- `previous/` and `previous-assets/`: pre-refinement evidence preserved before edits.

Comparisons normalize **card content width to 332px**, preserve aspect ratios and
retain OS/browser chrome differences. Vertical measurements align the prayer card
top to distinguish content spacing from system insets. Approximate reference crop
boundaries have ±2 source-pixel uncertainty. There is no misleading global pixel
similarity score.

At 360px, prayer height is 94px versus ~92.65px in the normalized reference; timetable
48px versus ~48.26; intentions ~209.39px versus ~208.47; Quran and dhikr cards 66px
versus ~66–67px; Hadith 82px versus ~81.07; reflection 72px versus ~66.91. Below the
prayer anchor, section tops differ by approximately **3–6.3px**. Reflection ends near
811.4px, above navigation starting at 812px in the 880px-high fixture. Earlier Quran
card top was ~572.7px; refined top is ~507.4px. This is measured web evidence, not a
claim that native geometry matches these values.

Longer real content, additional intentions, shorter screens and larger fonts scroll
naturally. Font sizes were not reduced to force viewport fit. There are no text line
limits on Hadith/reflection, and controls retain appropriate touch area sizes.

### Remaining visual differences / manual validation

1. Original painted mosque texture and light falloff are not reproduced exactly.
2. Raster-derived ornaments retain some gaps and stepping; occluded strokes are absent.
3. The light ornament geometry shares the dark trace with a light tint; low-contrast
   original light stroke variations are not independently recoverable cleanly.
4. Font rasterization, editorial serif metrics, icon contours and some wrapping differ
   from the mockup. Reflection currently wraps to three lines in the 360px fixture.
5. Native rendered screenshots, Samsung Flip safe areas, TalkBack, Android large text,
   GPU image compositing and on-device visual sign-off remain **pending**. No APK was
   installed, so existing installed screens were not presented as current evidence.
6. No live authentication/cross-device production sync claim: regression verification
   is synthetic/local; B01 was not deployed or modified.

Visual sign-off is still required. B02 has not begun.

## Reproduction commands

From the website root (Node/Python must be on PATH, or use the configured runtimes):

```powershell
node tools/refine-home-artwork.cjs
node tools/refine-home-artwork.cjs --check
node --test tests/*.test.cjs
node --test tools/b01-db-tests/migration.test.cjs
node tools/build-home-data.cjs --check
$env:BARAKAH_VISUAL_OUTPUT='docs/home-refinement-evidence/refined'
node tools/home-visual-check.cjs
python tools/compare-home-refinement.py
```

The generator uses the registered approved source images from the active mobile
project. Its existing Sharp, Playwright, Pillow and NumPy runtimes are local tooling;
no application dependency was added. After regenerating, copy the same artwork
files to the mobile asset directory; the cross-platform test detects divergence.
The older `generate-home-assets.cjs` owns legacy line icons/assets, not the new
`artwork/` source set.

From the active mobile root:

```powershell
pnpm typecheck
pnpm test
node scripts/build-web-sync.js 'C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker/tracker-sync.js' --check
node node_modules/expo/bin/cli export --platform android --output-dir 'C:/Users/wasif/Downloads/Barakah-home-bundle-check'
```

Do **not** use `pnpm android` for a build-only verification: that script installs and
launches. Approval is still required for installation, deployment or B02 work.

## Connected-device follow-up

Installation was subsequently authorized and completed on 2026-10-25. Live Samsung
light/dark screenshots are now captured, and the native backdrop sizing issue found
on-device was corrected and reinstalled. See
[B00_HOME_DEVICE_VERIFICATION.md](B00_HOME_DEVICE_VERIFICATION.md) for the final APK,
107-test result, evidence paths and **inactive B01 server-sync warning**. Earlier
statements about no installation/native screenshots pending describe the pre-install
stage. Fixed-fixture native pixel parity and broader accessibility checks remain pending.
