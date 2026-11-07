# Shader curl implementation — 2026-11-04

Status: PARTIAL. No device installation or visual acceptance in this iteration.

Added Expo-selected Skia 2.14.0, Reanimated 4.7.1 and Worklets 0.13.0; updated package and pnpm lockfile. Existing prototype defaults to shader, with corner and cylinder comparison controls retained.

New source under src/features/quran/immersive:
- curlConfig.ts: tunable radius, thresholds, spring, paper and shading settings.
- curlShader.ts: inverse cylinder mapping, front/back candidate sampling, paper show-through and contact shading.
- ShaderCurlSurface.tsx: image decoding, UI-thread gestures/uniforms, interruptible settling and completion callback.
Modified CurlPrototype.tsx and CurlPrototypeHarness.tsx to connect the new experimental renderer. Added tests/shaderCurl.test.ts.

Focused tests: 16 passed in four suites. Full suite and TypeScript outcomes recorded separately when completed. Runtime shader compilation, visual correctness, edge quality and frame performance remain unverified. No claim of Google Play Books parity.

Outstanding: exact QCF V2 dataset/redistribution verification, persistent texture cache/prefetch, animated taps, slide/none settings and fallback, accessibility actions, mode-switch progress integration, and rendered/device testing. Current real-Quran prototype still uses the existing flowing page content; it is not an exact printed Mushaf. The Quran Foundation documented page-layout API requires authenticated access. No API secret was added or exposed.

The approved production reader, Home, B01/B02 persistence and production configuration were not modified. No APK built/installed; no deployment or commit. This renderer must remain experimental until runtime and content gates pass.

## Validation results
TypeScript: PASS after dependency installation and Gesture Handler declaration compatibility correction.
Focused animation/state/capture tests: 16/16 PASS (four suites).
Full native suite: 395 PASS, 1 FAIL (45 suites, 44 passing); existing Tafsir mounted-test setup exceeded its 5-second timeout during concurrent validation. Isolated unchanged Tafsir rerun: 3/3 PASS in 2.566 seconds. The original full-run failure is retained; no test weakened.
Dependency installer reported peer warnings; peer compatibility and native build remain pending. No runtime SkSL compilation or device frame trace has run for this shader implementation.
