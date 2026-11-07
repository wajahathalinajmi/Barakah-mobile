# Dependency and evidence validation

Branch codex/mushaf-shader-validation-20261104. Expo SDK58; newArchEnabled=true; Hermes=true. Expo58.0.14 ->58.0.23 and RN0.88.0 ->0.88.1. Animation pairing retained: Skia2.14.0, Reanimated4.7.1, Worklets0.13.0, Gesture Handler3.3.0. Added matching Metro-config0.88.1 to satisfy Worklets.

Initial Expo check:
| Package | Installed | Expected | Change |
|---|---|---|---|
| expo |58.0.14|~58.0.23|patch|
| expo-audio |58.0.9|~58.0.11|patch|
| expo-constants |58.0.12|~58.0.15|patch|
| expo-font |58.0.8|~58.0.11|patch|
| expo-linking |58.0.13|~58.0.16|patch|
| expo-router |58.0.23|~58.0.30|patch|
| expo-sharing |58.0.19|~58.0.22|patch|
| expo-sqlite |58.0.13|~58.0.15|patch|
| expo-status-bar |58.0.3|~58.0.4|patch|
| expo-system-ui |58.0.6|~58.0.7|patch|
| react-native |0.88.0|0.88.1|patch|
| react-native-safe-area-context |5.10.1|~5.11.1|minor|
| react-native-screens |4.30.0|~4.30.1|patch|
| jest-expo |58.0.11|~58.0.14|patch|

## Declaration workaround
Previous exact structural change:
```diff
-return <GestureHandlerRootView style={{width,height}}><GestureDetector ...>...</GestureDetector></GestureHandlerRootView>;
+return React.createElement(GestureHandlerRootView, null, <GestureDetector ...>...</GestureDetector>);
```
This bypassed the missing children/style declaration, not a runtime compatibility fix. Resolution probe proved @types/react MODULE_NOT_FOUND from the isolated Gesture Handler package. Scoped pnpm packageExtension now supplies the existing ~19.3.0 types to Gesture Handler3.3.0, like the existing view-shot convention. Normal JSX restored. No any cast or patched declaration.

## Remaining warnings and proposed resolution
- Worklets missing Metro peer: matching Metro-config0.88.1 added.
- react-dom19.3.1 expects React^19.3.1, root is19.3.0: unresolved; align optional web React-DOM to19.3.0 in a separately scoped dependency change. No React upgrade made.
- Missing expo-asset peer from expo-audio: add SDK-selected expo-asset in a separately authorized dependency change.
- Duplicate expo-constants58.0.12/.15 and expo-font58.0.8/.11: align those two root packages to Expo expectations; prohibited other-package updates were not applied.
- app.json android.usesCleartextTraffic rejected by schema: move equivalent Android behavior to existing native config/plugin after review; production config untouched.
- Remaining12 outdated packages: update separately; no exclusions used to hide warnings.
- Doctor's original npm ENOENT: rerun through pnpm --package=npm --package=expo-doctor dlx expo-doctor succeeded in running checks;16/20 passed,4 failed. Logs doctor-aligned.txt.

## Evidence tooling
Dev-only route /mushaf-evidence, static asymmetric PNG fixtures, fold/radius/angle/touch-Y sliders and exact presets. Overlay: compile status/error, sampled fold, JS RAF/UI callback FPS and image-dimension RGBA memory estimate. No performance acceptance or GPU measurement claimed. Cylinder default preserved.

## Tests
Earlier aligned sequential runs:395pass/1fail59.145s (Tafsir setup timeout), then396/396pass15.138s. Final post-extension TypeScript/full results appended after completion. No measured Jest setup-time baseline exists; total suite durations are not setup measurements.

No device build/install performed. Native build readiness remains blocked by outstanding Doctor findings and requires validation. See DEVICE_TEST.md. Production Home, reader, B01/B02 and configuration were not edited.

Final run: TypeScript completed without diagnostics (the shell proceeded to Jest). Final regression suite failed; see aligned-final-tests.txt for exact counts and mounted setup timeout traces. Metro peer now reveals legacy @react-native/community-cli-plugin0.88.0 requires Metro-config0.88.0, whereas root RN/Metro are0.88.1. This is an unresolved dependency blocker; do not build/install until the originating legacy CLI path is aligned. React-DOM peer remains unresolved. No claim of a consistent or device-ready dependency set.

## Dependency blockers resolved — latest validation
All Expo-expected versions applied, including jest-expo58.0.14 and SDK-selected expo-asset58.0.20. Web support retained: react-dom explicitly19.3.0, matching React19.3.0. Expo install --check: dependencies up to date. pnpm peers check: no peer dependency issues.

Root cause: @react-native/jest-preset0.88.0 plus workspace packageExtension pinned react-native0.88.0; that brought CLI-plugin0.88.0. Preset and extension now0.88.1; only CLI-plugin0.88.1 remains. Worklets0.13.0 declares @react-native/metro-config "*" and react-native "0.86 - 0.88". Matching root Metro-config0.88.1 retained. Unscoped metro-config is0.87.1 (Metro's separate version series), not a React Native0.88.0 requirement. No forced override or weakened peer range.

TypeScript PASS. Jest cache cleared. Two consecutive full --runInBand runs:45/45 suites,396/396 tests PASS in33.055s, then45/45 suites,396/396 PASS in13.485s. No first-run timeouts or failure traces. Logs blocker-tests-1.txt and blocker-tests-2.txt. Doctor complete output: blocker-doctor.txt.

Expo installer-added plugins were removed; no plugin/config behavior change retained. usesCleartextTraffic=false remains unchanged, with its schema warning deferred. No application source, production data, native installation or deployment changed in this dependency correction.
