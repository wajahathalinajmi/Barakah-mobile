# Staging curl response correction — 7 November 2026

Live baseline: connected Samsung SM-F741B, staging package cloudqa. Opened reader on page6. Scripted rightward350ms swipes at screen y650,1300,2100 produced pages7,8,9 respectively. Thus bottom-only was not universally reproducible after waiting between inputs. The installed baseline still disables curling after vertical scroll and reloads/captures neighbors per turn; those are confirmed source-level causes of intermittent unavailability. New code has NOT yet been live-verified.

Changes:
- Horizontal activation18->8dp; vertical failure24->16dp. Parent curl explicitly arbitrates against native ScrollView via requireExternalGestureToFail. JS scroll responder disabled on this staging view. Whole page surface participates, no bottom-only hit region.
- Removed permanent at-top gate. Vertical scroll suspends snapshots only during movement; scroll-end/momentum-end refresh current viewport before re-enabling curl. No stale top-of-page image used after scrolling.
- Reuse up to7 raw source pages per authenticated reader instance, keyed by edition/page. Cache dies on account change/unmount; no persistence changes. Current and each neighbor become available independently, rather than waiting for both neighbor requests.
- Capture settle delay200->32ms, while retaining measured layout and late-capture cleanup. This does not guarantee zero-latency: source, layout/capture and GPU decoding must still complete.
- Opt-in native inter-word justification/high-quality line breaking on staging only; defaultfalse preserves existing screens. Does not insert/remove Quran characters, combining marks, spaces or Tajweed boundaries. Last lines can legitimately remain shorter. Current content remains flowing source-grouped text, NOT fixed printed QCF line layout.

Research: Google Play Books distinguishes Original pages (fixed printed layout) from Flowing text: https://support.google.com/googleplay/answer/185545 . Gesture Handler documents native/pan relationships: https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/use-native-gesture/ . No Google renderer internals/tuning copied or asserted.

Validation: TypeScript PASS;46/46 suites and398/398 tests PASS in12.038s. Native justification compilation and fixed gestures still require the new cloud build and actual phone tests. No Google Books parity claim. No production deployment, database migration or data reset. Existing user-selected radius/angle/touchY retained.
