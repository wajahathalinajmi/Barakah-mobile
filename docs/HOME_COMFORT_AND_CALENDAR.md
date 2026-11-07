# Home comfort, Hijri calendar and prayer countdown — 2026-10-25

## Authorized changes

The user requested full Hijri month names with local date adjustment, the compact
Arabic honorific after Allah, a second-by-second prayer countdown with a five-minute
NOW state, and less crowded cards. Icons remain unchanged pending their icon pack.
The current Home hierarchy, artwork, palette and typography are retained.

## Implementation

- `src/features/home/homePresentation.ts` is the canonical source for both platforms;
  `tools/build-home-data.cjs` generates the website's `home-data.js`.
- Hijri month names are expanded explicitly (e.g. Jumada al-Ula), avoiding platform
  ICU abbreviations such as Jumada I. Profile provides -2, -1, 0, +1 or +2 days.
  Invalid adjustments resolve to zero. The calculated calendar is not an official
  moon-sighting announcement; local calendars can differ.
- The preference is `profile.hijriAdjustment` in the existing tracker document.
  It uses the existing account-scoped persistence/sync action. No schema, RPC,
  RLS, authentication or B01 protocol changes. Prayer calculations and Gregorian
  keys for intentions, journal and dhikr history are unaffected.
- Added U+FDFE **﷾**, ARABIC LIGATURE SUBHAANAHU WA TAAALAA, after Allah in the
  welcoming blessing. Existing Noto Naskh Arabic contains the glyph; it is loaded
  explicitly for this span. Website includes the same font and OFL license.
  The accessible label spells out the honorific. Source:
  https://unicode.org/charts/PDF/Unicode-17.0/U170-FB50.pdf
- Native `HomePrayerSection.tsx` isolates once-per-second state updates from the
  rest of Home. It stops the clock in the background, on historical dates, when
  prayer data is absent and on unmount. It immediately refreshes on foreground.
- Prayer countdown uses actual instants and tabular numerals. At each Salah time
  it displays bold NOW for [start, start + 5 minutes), then shows the next actual
  prayer. Sunrise stays in the six-entry timetable but is not treated as Salah.
  No tomorrow Fajr is invented if the provider has not supplied it. NOW is a UI
  display interval requested by the user, not a prescribed religious duration.
- Web `home-view.js` updates only the countdown text each second, preserving focus
  and counter/date dialogs. It refreshes the prayer card when its target changes.
  Hidden tabs stop their timer; returning refreshes the current state.
- Existing connected timetable was intentional in the approved reference.
  Connected related controls are a recognized design pattern, although this
  timetable displays information rather than selectable options. Spacing is now
  clearer: 4dp gaps, no joining vertical borders and 54dp minimum entry height.
  Background remains quiet with only the relevant prayer emphasized.
  Design reference: https://m2.material.io/go/design-buttons/
- Main card spacing 9 -> 12dp; intentions padding 8 -> 12dp, rows 44 -> 54dp,
  row gap 4 -> 6dp; continuation cards approximately 80dp minimum with 12dp padding.
  Hadith/reflection padding is 12dp. Prayer card minimum is 112dp, with 14dp padding.
  Greeting-to-prayer spacing is 12dp. No larger icons or brighter surfaces introduced.
  Natural scrolling is expected; content is not squeezed to fit one viewport.

## Files

Native: `src/types/tracker.ts`, `src/features/home/homePresentation.ts`,
`src/features/home/HomeScreen.tsx`, `src/features/home/HomePrayerSection.tsx` (new),
`src/features/home/ApprovedHomeUI.tsx`, `src/features/profile/ProfileScreen.tsx`.

Web: `home-data.js` (generated), `home-view.js`, `home.css`, `app.js`,
`assets/home/fonts/NotoNaskhArabic.ttf` and its OFL license.

Tests: native `homePresentation.test.ts`, `homePrayerClock.test.tsx` (new),
`profileInteractions.test.tsx`, `trackerSync.test.ts`; website
`approved-home.test.cjs`, `profile.test.cjs`, `home-artwork.test.cjs`;
`tools/home-visual-check.cjs`.

## Automated validation

- Native TypeScript: passed.
- Native Jest: **115 tests, 21 suites passed**, including mounted clock lifecycle,
  seconds, NOW boundaries, Profile preference and existing B01/account regressions.
- Website Node: **37 tests passed**, including persistence and Quran regressions.
- Generated helper parity: passed.
- Browser fixtures: light/dark at **360, 412, 700, 1440px**, no horizontal overflow,
  150% text/reduced-motion, navigation, habit/counter/day interactions and clock
  boundary transitions passed. Evidence: `docs/home-comfort-evidence/`.
- Light 360px browser capture inspected: full month, supported honorific, separated
  timetable spacing and roomier panels. This is fixture evidence, not pixel parity.

Initial validation exposed test fixtures missing the newly used shared helper,
old assertions for minute-only countdown, and assertions counting React renderer
scheduling as prayer timers. Fixtures now load the real helper, assert seconds,
and check the component's interval cancellation specifically. No failing test
was ignored. The extracted prayer-artwork test follows the actual new component.

## Limitations / device follow-up

The B01 production server upgrade remains inactive; synchronization code was not
changed and no production migration was applied. The new preference uses the
same local persistence/outbox path; live cross-device server sync is not claimed.

No commits, deployment, production data operations or B02 implementation.
Device build and live checks are recorded below when complete.

## Installed-device validation

- Standalone arm64 release built successfully in **2m23s**, 438 tasks; installed
  with `adb install -r` on Samsung Galaxy Z Flip 6 SM-F741B, retaining the signing
  identity and app data. Package update time: **2026-10-25 17:33:38**.
- APK SHA-256: `0BA3FC8A1FC930589B4D34FAE3604D647D3049B018B178C4ECB1EE7A846CCCD6`.
- Inspected actual-account Home in light and dark: full Jumada al-Ula month,
  supported stacked Arabic honorific, blessing gap, larger/roomier cards, timetable
  spacing and live seconds display. Inspected Profile and opened all five date
  offsets without changing the user's calendar preference. Dark Home restored.
- Recent process logs: no matching fatal, JavaScript exception or bundle connection
  error. Five-minute NOW behavior verified in mounted/native and browser fixtures,
  not by changing the phone clock or waiting for a real prayer boundary.
- Native Home continuously updates, so Android UIAutomator could not reach an idle
  state. The screenshot was current but its first hierarchy dump was stale. That
  hierarchy was rejected as evidence. The diagnostic helper now refuses to read
  an old hierarchy after a failed dump and supports screenshot-only capture.
  Profile/options produced fresh, successful hierarchies.
- Private actual-account screenshots remain outside Git in the existing
  `barakah-device-validation` visualization folder: `comfort-home-dark.png`,
  `comfort-home-light.png`, `comfort-home-final.png`, `comfort-profile-calendar.png`,
  `comfort-calendar-options.png`. No real account screenshots were added to docs.
- No pixel-perfect claim. Physical-device larger-text, TalkBack and fold/unfold
  verification remain pending; browser enlarged-text checks passed.
- Gradle emitted existing deprecation warnings; the build succeeded. No unrelated
  toolchain changes were introduced.
