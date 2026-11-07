# F2-M implementation ledger

M1 IN PROGRESS — not accepted. M2/M3/M4 NOT STARTED.

Created under active mobile root:
- src/features/quran/immersive/curlPolicy.ts
- src/features/quran/immersive/CurlPrototype.tsx
- modules/barakah-quran-text/android/src/main/java/expo/modules/barakahquran/BarakahCurlPrototypeModule.kt
- tests/curlPolicy.test.ts

Website documentation only: docs/frontend/immersive-mushaf/*.md. No website application development.

No production route, module config, tracker, provider, native text shaping, backend or approved Home changes. No package dependency. Unregistered native class remains unreachable from current app. Removal is deletion of these prototype files; no user-data rollback needed.

Initial TypeScript found host ref type mismatch; corrected to ComponentRef<typeof View>. Actual rerun/native/test results follow. Staging-only Kotlin compilation does not establish real gesture, fidelity or performance acceptance. Do not start M2 before M1 review and approval.

## Staging harness preparation

Added src/features/quran/immersive/CurlPrototypeHarness.tsx (no production route). Only the disposable staging copy registers BarakahCurlPrototypeModule and adds app/mushaf-prototype.tsx. Production module config remains unchanged. Harness is gated to exact staging application ID; it uses existing public page/edition service and source page metadata, local preview page state only, theme/script toggles and explicit Prepare/Cancel. Complete native text remains scrollable. Height measurement disables capture for overflowing pages; do not shrink/clamp Quran text into textures. This is not production integration.

Tests executed on current source: TypeScript PASS; focused policy3/3 PASS; full native **383/383 tests,42/42 suites PASS** (98.75s). Native compile initial pass4m1s; final-source repeat running. No new APK build/install, no device state altered. Awaiting explicit test-install authorization per supplied section18 Step4; M1 acceptance remains PENDING until actual gesture/fidelity/performance evidence.

## Reproducibility / safety boundary

Compilation command (staging Android directory, existing protected operator environment): `gradlew.bat :barakah-quran-text:compileReleaseKotlin --offline --max-workers=1`. This does not assemble/install APKs. Do not run pnpm android (it installs the production package). Existing staging native module config alone includes the experiment; source module config remains original. Test route: staging-only /mushaf-prototype. No Home/reader entry was added.

To disable: remove only staging app/mushaf-prototype.tsx and the BarakahCurlPrototypeModule entry from staging modules config. Remove prototype source files if desired. Do not clear SQLite, authentication, app data or queues. Production requires no rollback because no live integration was made. A new staging build must use a new versionCode and pass existing identity/signature/endpoint verification before any authorized installation. Staging snapshot configuration changes are not an assertion of runtime success.

Install authorization is pending pursuant to supplied F2-M section18 Step4: “Do not install a new APK or alter device state without authorization.” M2–M4 approval is separate and not requested as if M1 had already passed.

## Final source validation for this iteration

Final-source staging Kotlin compilation **PASS**, BUILD SUCCESSFUL3m7s,59tasks(2executed57up-to-date). Earlier compile also passed4m1s. TypeScript PASS. Focused policy3/3 PASS; complete native383/383 in42suites PASS. No native warning/error was suppressed; existing Gradle deprecation warnings remain. No APK assembled or installed. No actual frame/memory/fidelity measurements yet: M1 remains IN PROGRESS, DEVICE ACCEPTANCE PENDING.

### Authorized device validation
1009 built, isolated, installed and exercised. Report contains source fidelity comparison, frame/PSS evidence, system-edge conflict and mechanical-curl limitation. Two harness defects corrected in1010, build in progress; TypeScript passed. M1 remains NOT ACCEPTED for production integration; M2–M4 untouched. Production app/server/user records untouched. New tools/b01-staging/mushaf-metrics.cjs is staging-version guarded and collects only app rendering/memory diagnostics.

## Latest validation / stop boundary

Staging1010 installed and runtime checked; SHA2636e5e05d2ae03214d343ef161133012b61c694bf8c6524e889cbbd2b32a0a9. Production metadata unchanged; real saved continuation retainedayah6. Boundary/diagnostic defects fixed and retested. Current native383/383,42suites and TypeScript PASS. Sample377frames,p95=8ms,PSS274490KB; not an FPS/latency/leak certification. Final reverse runtime inconclusive; prior1009 reverse completion observed. See report/evidence for actual passes and open issues. Prototype installed for review; M1 visual quality NOT ACCEPTED. No M2/M3/M4 integration.

## M1.1 — 2 November 2026
New isolated X/Y corner mesh, selectable cylinder baseline, explicit readiness, native interruption/viewport safeguards, live-at-rest and retained native-page handoff implemented. TypeScript PASS,392native tests44suites PASS,8actual Kotlin geometry groups PASS. Staging1011 built and statically verified; NOT INSTALLED. See F2M_M11_ACCEPTANCE_REPORT.md. Final screenshot/physical quality/performance acceptance pending installation authorization. M1.1 PARTIAL, M2–M4 not started.
