# F2-M1.1 acceptance — PARTIAL, device validation pending

## Implementation
Active mobile changes:
- modules/barakah-quran-text/android/src/main/java/expo/modules/barakahquran/CornerFold.kt — pure X/Y corner kernel.
- modules/barakah-quran-text/android/src/main/java/expo/modules/barakahquran/CylinderBaseline.kt — preserved selectable1010 renderer.
- modules/barakah-quran-text/android/src/main/java/expo/modules/barakahquran/BarakahCurlPrototypeModule.kt — mesh/front-back lighting, live-at-rest, safe insets and serialized native transitions.
- src/features/quran/immersive/CurlPrototype.tsx — identity/readiness guards and native-error fallback.
- src/features/quran/immersive/capturePair.ts — temporary file ownership and late-result cleanup.
- src/features/quran/immersive/previewState.ts — tested readiness and atomic adjacent-data promotion.
- src/features/quran/immersive/CurlPrototypeHarness.tsx — asymmetric test surface default, comparison, real Quran captures, conventional controls, themes/scripts/reduced-motion and retained live surfaces.
- tests/cornerCapture.test.ts and tests/previewState.test.ts —9new tests.
Website tools/documentation only: tools/b01-staging/CornerGeometryChecks.java and these five reports/baseline copy. No website product change.

Dependencies added: NONE. No major renderer replacement; existing Canvas/native module and existing view-shot reused. Staging source copy and existing module registration/route retained. Original text renderer, main Quran reader, Home, production config, Auth, B01/B02, database and saved user data are unchanged. No device-state operation or new installation performed.

Validation: TypeScript PASS. Actual compiled Kotlin geometry8checks PASS via existing JDK21/Kotlin runtime, no new test dependency. Android module Kotlin compile PASS3m24s(59tasks,2executed). Native full392/392tests44suites PASS after idle reruns; initial Tafsir setup timeout remains documented. QA APK preparation is underway; final artifact result/hash follows.

No new physical visual/performance evidence. RTL/source safety and state logic are source-tested, not fully device accepted. No claim to physically convincing paper, seamless handoff, lossless animation,60FPS or bounded long-session PSS. Resting surface now uses original live text by design; raster cause investigation remains inconclusive. New corner clipping/back-face path quality and allocation costs need inspection/profiling.

VERDICT: PARTIAL — implementation and automated checks complete for this iteration, physical acceptance pending. NOT ready for M2 integration. Request explicit permission to install the isolated reviewed staging APK, then execute all24physical cases/visual evidence. Do not start M2–M4 or a major GPU/dependency change without further approval.

## Final artifact / validation gate

Frozen source final staging build **PASS7m6s**,388tasks31executed357up-to-date. Earlier intermediate builds5m15s and6m40s were superseded after static review; no intermediate artifact is offered as current acceptance. Exact final native bytecode proves focus-loss cancellation, opaque backside paint, projected-winding rejection and consistent mask winding. Actual compiled Kotlin geometry **8groups PASS** including Android mesh topology/front-face orientation. Final TypeScript PASS; complete native suite **392/392 tests,44/44 suites PASS**,15.416s. Earlier concurrent Tafsir timeout and successful idle rerun remain recorded; assertions/timeouts unchanged.

APK verification PASS: version1011, packagecom.barakah.spiritualtracker.staging, standalone debuggable QA, minSdk24/target36, arm64,48,067,996bytes. SHA256 **f9190c9448cf7352c8c71e826e279876e3653bcc957d429907e20aa67c078a9a**. Retained staging signerSHA256c0cb5a2431ee3e78d74d315c205ba04ee745698f9abb7cb448bf1c674185d352; different from production signer. Embedded staging endpoint/database/SecureStore detected; no production project reference, packaged private key or known privileged credential found. Reviewed binary preserved outsideGit: C:/Users/wasif/AppData/Local/Temp/Barakah-B01-Staging/android-qa/barakah-staging-m11-1011.apk.

Bundle source-map validation matches the exact current wrapper/harness/capture/state files. m11-source-manifest.json proves active/staging prototype parity. m11-native-validation.json records bytecode/JVM checks. m11-protected-source-check.json confirms unchanged existing main Quran route/window/resources, AppProvider and notes/preservation paths against their preexisting1008 baseline. No new Android installation, ADB interaction or device-state change performed during M1.1.

The existing tools/b01-staging/mushaf-metrics.cjs allowlist was extended only to1011 for future approved measurements; syntax PASS, not run against phone. No website product code modified. Initial staging build source-copy/compilation and final static review were validated independently; pure geometry checks are not screenshots.

**Installation approval boundary:** user specification section14 says “Do not install an APK without explicit authorization for that installation.” Request approval for this exact isolated1011 APK before any device validation. Existing1010 device evidence remains historical; all24 M1.1 physical cases remain NOT TESTED. No M2/M3/M4 integration is authorized. Verdict remains **PARTIAL — prepared and source-validated, not visually/device accepted**.
