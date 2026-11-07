# M1 prototype report

Implemented, not accepted: additive BarakahCurlPrototypeModule.kt; unrouted CurlPrototype.tsx capture wrapper; curlPolicy.ts and three policy tests. Existing production module config intentionally does not register the prototype. No app link, permanent dependency or persistence. No APK installed.

Prototype uses private cache PNG captures from caller-provided native page refs; decode rejects external files/URLs and over-budget sizes. Two bitmaps are recycled on replacement/detach; view-shot temporary files released on identity change/unmount, including late completion. Native drawing projects64 strips around a cylinder and paints back-facing strips as blank paper. It does not synthesize religious content. Edge-region gestures support cancel/accept, velocity threshold and direction; reduced-motion disables gesture surface. Accessibility must remain on original semantic text and labelled conventional controls; texture is not a substitute.

UNVERIFIED: Arabic/Tajweed pixel fidelity; exact next/previous curl mapping; viewport aspect; full-page overflow behavior; frame latency/FPS/spikes; actual memory/repeated-turn stability; long pages; transition handoff; blank/stale frames; TalkBack. No performance or acceptance numbers invented. Horizontal cylinder ignores finger Y for curvature; not a physical corner simulation. Texture replacement/handoff still needs harness validation. No M2/M3 integration authorized by this report.

M1 requires a staging-only runnable harness/registration, current/adjacent authoritative pages, and explicit authorization before installing a test APK or altering device state as required by the supplied specification. Existing1008 installed reader is unchanged. Do not treat policy tests as native event or rendering proof.

A staging-only harness is now prepared: src/features/quran/immersive/CurlPrototypeHarness.tsx, staging app/mushaf-prototype.tsx and staging-only module registration. This supersedes the earlier statement that the harness still needed creating. It has not been run on a device. Full native383/383 and TypeScript passed; this establishes regression/policy validity only, not native curl quality. No production route or registration added.

Final validation: TypeScript PASS; policy3/3 PASS; full native383/383 PASS; final-source native Kotlin compile PASS3m7s. Native rendering, gesture fidelity and performance remain PENDING. No new APK installed and no M2 integration.

## Physical-device experiment — staging1009

User approved build/install. Built6m32s(388 tasks52executed), SHA256 f4ba1aaf82632802d173b87a2cbbc2c78cdaf7d41ed6caf6835ba619cc8730ce. Verified own staging signer/package/endpoints/no privileged credential findings. Installed separately on Samsung SM-F741B; production installation metadata unchanged. Original staging synthetic-B session retained.

Observed scripted Android input tests (not a human-finger certification):
- Prepared authoritative Uthmani page1/2 captures. Native diagnostic **16,485,120 bytes** combined bitmap allocation.
- Slow partial drag fromx250→410 at1200ms remained on previewpage1 (cancellation).
- Slow accepted rightward dragx250→1000 at6000ms advanced1→2. Captured actual mid-gesture deformation; image inspected.
- Prepared reverse dragx830→100 at2000ms returned2→1. Initial attempt before capture readiness did not turn; readiness must be explicit.
- Left-edge x80 test returned to Home, consistent with Android system Back; not recorded as native cancellation success. No fatal log match; Home saved position stillAl-Baqara ayah6.
- Source-backed light Tajweed turn1→2 also succeeded. Native dark Tajweed live page2 screenshot inspected: actual colored joined Arabic visible. File f2m-1009-dark-tajweed-live.png was misnamed during testing: it is LIGHT Tajweed. Correct dark evidence is f2m-1009-theme-confirmation.png; do not infer theme from filenames.

Measured Android gfxinfo summary since reset for one Uthmani slow-turn scenario:739 rendered frames,11janky(1.49%),p50=7ms,p95=9ms,p99=10ms. Detailed CSV frame rows are absent on this Samsung build; initial collector zero detailedFrames must NOT be read as zero rendered frames. Summary extracted into evidence. Later cumulative multi-action/Tajweed scenario1527frames52janky,p95=14ms,p99=17ms; not an isolated per-script benchmark. Neither proves touch latency or constant FPS. QA APK is debuggable/unminified; measurements are not a production-release guarantee.

PSS observations: baseline243257KB; after intercepted edge scenario294301KB; after slow turn308002KB; later Tajweed305825KB. Includes app/renderer/network/GPU overhead, not just textures. No long-run leak/RTO claim;100turn stability not measured.

Exact RGB resting comparison on page1 region[0,700,1080,2500]:28851/1944000 pixels differ (~1.48%) between original live rendering and captured rest. Screenshots look close at reading scale, but NOT pixel-identical. Rasterization/resampling cause is not independently isolated. No Quran source strings were changed, but visual fidelity is PARTIAL, not lossless-certified.

Critical verdict: **M1 NOT ACCEPTED FOR PRODUCTION INTEGRATION.** Finger-driven cylindrical deformation runs, but inspected mid-curl is a mechanical vertical band/crease, not yet a convincing physical corner curl. Blank reverse paper is used; no mirrored Arabic is fabricated. Native GPU/curved mesh or a better perspective mesh should be the next M1 investigation before any M2/M3 integration, not a slide presented as a curl.

Runtime defects found: verbose React event diagnostics crowd controls; previous-direction page1 boundary clears live content. Narrow fixes prepared in staging1010: unwrap nativeEvent, retain live source page at boundaries and prohibit no-adjacent capture. These fixes are not accepted until installed/retested. Existing renderer/reader and persistence untouched. Temporary cache guard now supports only app-owned internal and app-owned external cache, matching installed view-shot implementation; arbitrary files/URLs remain rejected.

## Corrected installed artifact — staging1010

Built3m14s(388 tasks41executed). Verified/installed isolated packagecom.barakah.spiritualtracker.staging; version1010; APK47,875,136bytes, SHA2562636e5e05d2ae03214d343ef161133012b61c694bf8c6524e889cbbd2b32a0a9. Own retained staging signer; production installation metadata unchanged. No production/server writes, no settings/database resets. No unsafe runtime endpoint/credential findings. QA debuggable/minification-off artifact, not production release.

Retested1010: first-page previous boundary retains complete live text and shows “No adjacent page in this direction”; diagnostic nativeEvent unwrapped; prepared cancellation stayspage1, accepted turn reachespage2. Actual frame summary for sampled cancellation+turn:377frames8janky,p50=5ms,p95=8ms,p99=13ms; totalPSS274490KB. Detailed CSV absent, latency not measured. Reverse mechanics previously exercised1009; final1010 reverse recheck was inconclusive because page was already at first boundary before the injected gesture; do not claim a separately confirmed final-artifact reverse test.

Returned from prototype to Home: saved continuation remainedAl-Baqara ayah6, identical to pre-prototype Home. UID-scoped1010 logs: no matching fatal/SQLite/unhandled errors observed. Cold-start deep-link issued before hydration initially landedHome; reopening after session hydration reached prototype; no auth/session logic modified to force it. Final full native suite383/383 tests42/42suites PASS(78.582s), TypeScript PASS. Prior source compile success does not replace this current-artifact evidence.

Remaining: convincing corner curl/underside/shadow quality (NOT ACCEPTED), source-vs-texture raster differences, system-edge Back coexistence, clear readiness affordance, handoff blank/stale-frame video, sustained repeated-turn memory, latency, fold/font scales, TalkBack/reduced-motion device validation, last-page runtime boundary. Runtime dark Tajweed live page inspected on1009; not a final1010 whole-theme fidelity certification. Native geometrical engine is unchanged between1009/1010 apart from earlier app-owned cache compatibility correction included in1009;1010 fixes are harness/wrapper only.

A failed documentation copy command initially used the mobile working directory for website evidence; it stopped before copying/typecheck, then was corrected to the website root. No source or user data reverted. A node path typo during testing failed without execution. These failures are not passing validations.

**Verdict: staging prototype INSTALLED AND EXERCISED; M1 NOT ACCEPTED for production integration. M2–M4 NOT STARTED.** Recommend a more convincing perspective/corner mesh experiment within M1 before asking to integrate. No new graphics dependency is approved/installed.
