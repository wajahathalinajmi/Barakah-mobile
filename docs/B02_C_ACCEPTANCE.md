# B02-C — Contextual Home integration acceptance

Date: 2026-10-25. Scope: approved B02-C only. B02-D is not started.

## Result

The deterministic engine now reaches the existing native and vanilla-web Home
components through the B02-B flag and account-scoped preferences. The shipped
release remains **off**. No additional dashboard section, card, tab, UI framework,
notification, dependency, Supabase client, schema or migration was introduced.

This is implementation/local-test acceptance, not physical-device or production
acceptance. See limitations below before considering a rollout.

Roots: M = `C:/Users/wasif/Downloads/Barakah-mobile`; W =
`C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker`.

## Integration and preserved behaviour

| Existing component | Enabled contextual behaviour | Baseline/fallback |
| --- | --- | --- |
| Prayer card | Existing accurate next-prayer/countdown display gains a small “soon” label when the validated prayer rule applies; action menu explains/dismisses the suggestion | Original next-prayer/settings/retry behaviour; timetable and calculations untouched |
| Quran continuation | Same saved Surah/Ayah and Resume control; preferred-window supporting text and saved-position action | Original Read/Resume control and saved-place copy |
| Dhikr continuation | Matching morning/evening collection or selected existing dated counter; original horizontal card | Original dated counter/tap behaviour; no cross-date totals |
| Reflection | Optional app-authored invitation in the existing note, opening existing Notes | Original daily note and navigation |
| Intentions/Hadith/header/navigation | Unchanged | Unchanged |

The global ranking remains the existing engine's ranking. Each existing slot
receives its highest-ranked eligible candidate. No new large primary card appears.
No unchecked intention is interpreted as a missed Salah. No religious text,
recitation count, source reference, prayer time, obligation or reward was invented.
Existing daily Hadith/note selection, habit IDs, user content and B01 records remain.

### Context and lifecycles

- Device IANA timezone and local selected day match the existing daily-record
  convention. Prayer timestamps continue to use the provider's own timezone.
- Actual existing prayer requests produce envelopes with request location,
  original receipt time and six-hour application freshness limit. Cache reads do
  not falsely renew freshness. Invalid/missing/stale prayer metadata is rejected by
  the unchanged engine. This TTL is not a religious timing claim.
- Native Home shares validated Al Quran Cloud chapter metadata with the reader.
  The same existing endpoint/reader content is used; no alternate Quran provider.
  Failed/cancelled metadata requests give baseline Resume rather than fabricated
  metadata. The cache is public metadata in memory, not a new account store.
- Existing morning/evening selector was extracted verbatim into a small module
  and re-exported by the existing library. This avoids bundling the unrelated
  entire Dua catalogue into the shared web engine. No source content changed.
- Existing dated counters and full, unfiltered adhkar counts feed the engine.
  There is no trustworthy interaction timestamp in old records; stable-ID fallback
  remains, rather than inventing “last used” evidence or inferred completion.
- Native journey refresh runs every 15 seconds only when enabled, focused and
  foregrounded; it stops on blur/background/disable/session expiry/unmount.
  Existing baseline prayer-second ticks and Home day rollover remain separate.
- Web reuses the existing Home clock; it creates no journey timer. Slot changes
  are checked at 15-second intervals. Visibility/route cleanup remains existing.
- Historical/future days yield no contextual recommendations. Existing dated data
  remains browsable and countable through the original controls.
- Actions recheck ownership, eligibility, current slot, validity and/or current
  persisted preferences. Stale captured callbacks cannot navigate/write for the
  next account. Dismissal writes use existing B01 entry points only.

### Dismissal and explanations

Native: long-press an existing contextual Resume/action to open its explanation
and “Dismiss for this period”. Resume/prayer controls also expose a custom
accessibility action. Reflection retains its original View all control.

Web: context menu/right-click or keyboard Shift+F10/ContextMenu on the existing
action opens confirmation with explanation. Accessible description/title identifies
this affordance. No extra visual card/button row was added. Expiration and the
128-record cap remain B02-B's. Dismissing a higher-ranked routine may expose an
eligible saved-counter suggestion in that same slot; practice history is unchanged.

Discoverability and TalkBack behaviour need device usability validation in B02-D.
No context menu is added to baseline controls when there is no suggestion.

### Exact destination handling

- Native Quran uses the existing saved-position Resume contract, preserving reader
  mode. Existing Mushaf page updates already persist the corresponding position.
- Native Learn accepts explicit morning/evening entry parameters even while
  mounted. Normal Learn-hub selection clears the contextual mode; it does not
  become a sticky override of unrelated navigation.
- Native dated-counter Resume opens the existing modal with the selected counter
  first. This optional ordering is disabled again when the flag/suggestion is off.
  No counter/history array is reordered in storage.
- Web adhkar entry selects the corresponding existing tab and clears stale search.
- Web contextual Quran Resume now uses the saved Surah/Ayah rather than merely
  the last selected Surah. It restores the source-provided Mushaf page or scrolls
  to the saved verse while retaining mode/progress. Existing Surah loads share an
  in-flight request to avoid duplicate fetches from this handoff. Late callbacks
  check owner/view/position validity before applying changes.

## Exact file inventory

### Native additions

- `M/src/features/journey/homeIntegration.ts`: shared flag-gated collector/presenter
  boundary, per-slot selection, validity and compact adhkar copy.
- `M/src/features/journey/useSpiritualJourney.ts`: focus/foreground lifecycle and
  real service/state collection.
- `M/src/features/journey/destinations.ts`: typed existing-route mapping.
- `M/src/services/quranChapters.ts`: extracted validated reader/Home metadata cache.
- `M/src/features/learn/adhkarLibrary.ts`: extracted existing routine implementation.
- `M/tests/journeyHome.test.ts`
- `M/tests/journeyHook.test.tsx`
- `M/tests/journeyHomeUI.test.tsx`
- `M/tests/journeyLearnNavigation.test.tsx`
- `M/tests/quranChapters.test.ts`

### Native modifications

- `M/src/features/home/HomeScreen.tsx`: existing slot copy/actions, original prayer
  receipt metadata, guarded explanations/dismissals and dated-counter targeting.
- `M/src/features/home/HomePrayerSection.tsx`: optional contextual label/menu prop;
  prayer calculation/countdown unchanged.
- `M/src/features/home/ApprovedHomeUI.tsx`: optional long-press/accessibility action
  props only; existing style geometry preserved.
- `M/src/features/home/DailyTasbeeh.tsx`: optional presentation-only focus ordering.
- `M/src/features/learn/LearnScreen.tsx`
- `M/src/features/learn/DhikrSection.tsx`: exact routine reentry.
- `M/src/features/learn/library.ts`: re-export extracted routine/types.
- `M/src/features/journey/selectors.ts`: import path only, to extracted routine.
- `M/app/(tabs)/quran.tsx`: shares chapter metadata service; Quran shaping/rendering
  and other reader behaviour unchanged.
- `M/scripts/build-web-journey.js`: reproducible lazy engine generation.
- `M/tests/approvedHome.test.tsx`: router focus test mock.
- `M/tests/journeySelectors.test.ts`: spies on extracted implementation, retaining
  the original empty/uncited/nonpositive-count checks.

### Website modifications/additions

- `W/home-view.js`: existing-slot presentation, guarded actions, original prayer
  cache metadata, shared clock refresh and context-menu handling.
- `W/journey-web.js`: real-input collection/signatures and dismissal adapter.
- `W/auth.js`: token-free read-only identity projection for canonical resolver and
  engine boundary. Existing ownership/session/synchronization flow unchanged.
- `W/app.js`: typed contextual destination handoff to existing Quran/Learn screens.
- `W/spiritual.js`: exposes existing chapter cache and guarded saved-Quran resume;
  existing Surah requests now deduplicated while pending.
- `W/spiritual-journey.js`: generated canonical TypeScript engine plus existing
  adhkar source. Engine/content factories are lazy; default-off does not invoke
  the engine. Bundle size: 137,480 bytes, uncompressed. This payload is still loaded
  as a script; a later approved optimization could split the lazy chunk.
- `W/tests/journey-home.test.cjs`: five real generated-engine/slot integration cases.
- `W/tests/tracker-auth.test.cjs`: token-free Home boundary/account invalidation.
- `W/tests/spiritual-reader.test.cjs`: saved-page/verse resume and invalidation.
- `W/tests/home-artwork.test.cjs`: updates obsolete pre-journey source assertions;
  byte-identical artwork checks remain.
- `W/tests/journey.test.cjs`: test caption now accurately describes settings scope.
- `W/tools/journey-home-visual-check.cjs`: reproducible local fixture-only browser QA.
- `W/docs/b02-c-evidence/`: eight screenshots and measured `validation.json`.
- This report, scope JSON and historical-plan/audit status pointers.

No CSS, font, image asset, theme token, five-tab definition, Android build/signing
configuration or B01 implementation service was changed.

## Validation performed

- Native TypeScript `tsc --noEmit`: PASS.
- Full native Jest: **322 tests / 33 suites passed**, no failures or snapshots.
  B02-B baseline: 291 / 28. B02-C adds 31 tests / 5 suites.
- Full website `node --test tests/*.cjs`: **58 tests passed**, no failures/skips.
- Canonical generator `--check`: PASS.
- Headless Edge/Playwright: **eight** combinations of light/dark, 360/412px and
  flag off/on. No page errors. All existing section x/y/width/height measurements
  match enabled versus disabled within the asserted one-pixel tolerance.
- Those browser cases exercise real engine-to-DOM wiring, matching morning tab,
  keyboard dismissal persistence without count loss, previous-day fallback,
  horizontal overflow and 150% text/reduced-motion checks at 360px.
- Native mounted tests exercise baseline/rollback in both themes, exact destination
  params, dismissal persistence, counter modal target, stale-owner callback guard,
  lifecycle cancellation, and nested Learn morning/evening reentry.
- Source asset SHA256 matches between native and website morning/evening JSON:
  `EEC053C4138BED6F3EC7DC3C0E06E926A935DCA24663788E5B97A0BFB5F71896`.
- Native scope hash comparison covers 106 original src/app/tests files. B01
  implementation services and the release flag policy are unchanged. See
  `B02_C_SCOPE_CHECK.json` for exact changed/added source paths.

Initial integration checks caught/fixed JSX/type issues, test-module boundary and
scheduler-mock issues, generated JSON interop, and a 360px subtitle wrapping onto
an extra line. Final runs above pass; no test expectation was removed to hide a
failing engine rule.

### Visual evidence and honest limits

Browser evidence: `W/docs/b02-c-evidence/home-{light|dark}-{360|412}-{enabled|disabled}.png`
and `validation.json`. Light and dark enabled/disabled captures were inspected.
The checks demonstrate preservation of the **current approved implementation's
layout**, not pixel-perfect identity with the original flattened mockups. Default
larger-text/content-driven scrolling remains necessary. Full-page captures include
fixed bottom navigation at the viewport boundary; content remains scrollable.

No Android screenshot/device/TalkBack validation was performed. No APK built or
installed. Native visual parity is not claimed from TypeScript/mounted tests.

## Remaining limits and rollout gates

1. B02-D requires approval: physical Android/UI accessibility, larger-text/device
   viewport checks, broader evening/prayer live browser coverage and rollout review.
2. Production default stays off. Existing B02-B enable/disable/grant instructions
   and its non-instant remote kill-switch limitation still apply. No grant assigned.
3. No real Supabase staging/two-account cross-device test was performed. Existing
   production B01 RPC/RLS readiness remains a rollout gate; local sync regressions
   do not prove server deployment readiness.
4. Native chapter cache is in memory. Cold offline metadata failure means no Quran
   suggestion; baseline reader/Resume remains available. No new disk cache/schema.
5. A shared web public chapter request already started while enabled can finish
   caching after disable. Its contextual callback is guarded and cannot apply a
   recommendation after opt-out/account/view change. No new requests/engine work
   are initiated while disabled. It is not a privileged/account-data request.
6. Time-driven contextual labels refresh up to every 15 seconds. Actions validate
   exact expiry at activation; the existing prayer countdown still ticks each second.
7. Dismissal context menus preserve the frozen layout but need usability/TalkBack
   validation; no claim of complete screen-reader acceptance is made.
8. No new religious-content licensing import, LLM, notification or background job.
   Existing source references/content and B01 synchronization are preserved.

No commit, deployment, installation, production-data edit or migration occurred.
Stop here; **B02-D awaits approval**.
