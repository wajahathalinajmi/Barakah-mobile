# Home aesthetic refinement — 2026-10-25

## Direction

User explicitly requested retaining the current Home composition/functionality while
restoring the earlier minimal aesthetic: softer whites, smaller icons, established
typography and quieter, cleaner geometric corners. This supersedes strict reproduction
of the oversized serif typography/bright icon treatment in the prior implementation.

## Changes

- Existing DM Sans body and **Manrope heading** fonts reused. Greeting 17→14dp;
  personalized name 31→25dp; paragraph fonts remain readable/scalable.
- Dark primary text softened from #F3F1E9 to green-tinted #DDE5DB; secondary text
  #A3AEA2. Icons use muted sage #A7BA9C instead of gold or white. Light cards use
  warmer #F8F7F1 and secondary text #687265.
- Continuation glyphs 40→32dp; intention glyphs 34→28dp; internal icons 28/26→22/19dp.
  Profile icon 25→20dp; moon 33→27dp; Home navigation icons 23→20dp.
- Interactive controls still retain 44dp hit-area minimums; smaller checkmarks remain
  inside full-width intention actions. No touch handlers were removed.
- Softer borders, subtler row boundaries, lighter weights and additional internal/
  inter-card breathing room. Natural scrolling takes precedence over squeezing every
  section into the initial fixture viewport. Scroll-above-navigation tests remain.
- Raster-derived noisy corner fragments replaced with **continuous eight-petal floral
  SVG linework**, matching the existing crop sizes and placements. Header opacity .25,
  continuation corners .24; atmospheric header illustration reduced in visual weight.
  This is clean reconstructed linework, **not an exact original artwork master**.
- Current prayer artwork, small streak badge, six timetable entries, intentions,
  stacked Quran/dhikr continuations, Hadith/reflection and five tabs retained.
- No service, auth, synchronization, database or religious content changes.

## Files

Mobile:
- `src/features/home/homeTheme.ts`
- `src/features/home/ApprovedHomeUI.tsx`
- `src/features/home/HomeScreen.tsx`
- `app/(tabs)/_layout.tsx` (Home-only icon styling)
- `tests/homeTheme.test.ts`, `tests/approvedHome.test.tsx`
- `assets/home/artwork/` shared SVG/PNG variants and manifest.

Website:
- `home.css` scoped overrides and local Manrope font registration.
- Shared `assets/home/artwork/`.
- `tools/build-home-ornament-lines.cjs` continuous floral source generator.
- `tools/refine-home-artwork.cjs`, `tools/trace-home-ornaments.py`: canonical generation
  preserves the user-authorized continuous ornaments rather than regenerating traces.
- `tools/home-visual-check.cjs`: retains responsive/interaction/large-text checks;
  removed the previous initial-viewport packing assertion to allow calmer spacing.

The native setup fixture has a 60-second cold-import allowance; functional assertions
retain their test timeout. This addresses the previously observed first-mount timeout,
not a relaxation of expected behavior. Failed setup teardown is guarded.

## Validation

- TypeScript: passed.
- Jest: **109 tests / 20 suites passed**.
- Website Node regressions: **35 passed**.
- Shared artwork export/hash/transparent-layer checks: passed.
- Eight browser cases (light/dark × 360, 412, 700, 1440px): passed.
- 150% browser text/reduced-motion and no-horizontal-overflow checks: passed.
- Contrast tests require at least 4.5:1 for primary/secondary text on Home surfaces
  and button labels, and 3:1 for icons. The initial proposed light muted shade failed
  this threshold and was darkened before final validation.

Browser evidence: `docs/home-calm-evidence/`, including both-theme viewport captures,
large-text captures, metrics and `before-after-light.png` / `before-after-dark.png`.

The original fine artwork/texture is unavailable as layered vectors. The new clean
floral patterns are an aesthetic reconstruction; pixel-perfect parity is not claimed.
B01 server synchronization remains inactive as recorded in the device verification
report. No production changes, website deployment or commits have been made.

## Installed-device follow-up

The standalone release build succeeded (5m04s) and installed as an update on the
connected Samsung Galaxy Z Flip 6. Live light/dark Home captures were inspected.
Smaller sage icons, restored Manrope headings, soft contrast and continuous floral
corners render correctly. Dark appearance was restored and the app left on Home.
Recent process logs showed no matching fatal, JavaScript or bundle connection error.

Real-account evidence remains outside Git under:
`C:/Users/wasif/.codex/visualizations/2026/10/13/01a135e6-9106-7871-ad40-289faf5c92ad/barakah-device-validation/`

- `calm-home-light.png`
- `calm-home-current.png` (dark)
- `calm-home-dark-final.png`

These are actual account/date captures, not fixed-data pixel-parity proofs. The
previously observed B01 server-upgrade warning remains outside this visual task.
No production migration was applied.

Installed APK SHA-256: D87D7E986995EC37CE500CA2536D10240051FB11BC4F17117198FD3637A7BB65.
Update timestamp: 2026-10-25 16:48:30 (device local time).
