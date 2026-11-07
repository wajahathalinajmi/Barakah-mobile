# M1 validation matrix

| Requirement | Status |
|---|---|
| Source architecture and three approaches | Inspected/documented |
| Standalone policy tests / TypeScript | Running; see ledger for actual result |
| Native Kotlin compile | Running; see ledger |
| Existing main reader unmodified | Source boundary preserved |
| Production module registration | Not added |
| Real finger-controlled native surface | Source implemented, DEVICE PENDING |
| Rest/early/mid/late/cancel/complete frames | PENDING |
| Arabic/Tajweed comparison with original | PENDING |
| Next/previous physical RTL | PENDING (policy only tested) |
| Frame-time/latency/repeated-turn memory | PENDING |
| Light/dark/360dp/fold/larger text | PENDING |
| Background/unmount/resource failure | PENDING native; cleanup source present |
| TalkBack | PENDING; no certification |
| M2–M4 | Not started |

Device procedure after test-build approval: render native source pages1/2 (both editions); capture equal-size complete surfaces; compare resting output pixel bounds and diacritics; slow edge drags at25/50/75%, cancel, forward/back, direction reversal, multi-touch and interruption. Collect Android frame metrics/meminfo before and after100turns; separate texture bytes from process PSS. Record device/API, thermal condition, artifact hash, videos/screenshots, source identities. Never use previous380-test baseline as curl acceptance. No performance target is claimed met until measured.

## Executed matrix follow-up

- Installed1010: PASS isolation/signature/production coexistence/session retention.
- First boundary/current live text: PASS1010.
- Cancel and forward scripted touch: PASS1010.
- Reverse: PASS1009;1010 independent recheck inconclusive, PENDING final confirmation.
- Resting pixels: PARTIAL, Uthmani1009 region1.48% RGB pixels differed; +/-2px search best alignment0,0. Do not claim lossless.
- Gesture visual: FAIL premium curl acceptance; actual mid-gesture mechanical crease recorded.
- Light Uthmani/Tajweed: observed1009; dark Tajweed live observed1009; whole-theme1010 matrix PENDING.
- Frames: MEASURED sampled Android aggregates, no CSV/touch latency. Native bitmap16.49MB; long-run memory PENDING.
- Progress retention: PASS Homeayah6 before/after1010 experiment. No native prototype persistence interface.
- Logs: no matching fatal errors during observed1010 window.
- Tests:383/383 native42suites, TypeScript PASS after narrow fixes.
- M2–M4: NOT STARTED.
