# F2-M1.1 test matrix

## Automated/compile
- Pure actual Kotlin geometry:8groups PASS (JVM checks; not native Canvas/device interaction).
- TypeScript: PASS; source tests/capture/state results recorded in acceptance report.
- Initial concurrent full run:387passed,1Tafsir mount setup timeout; not hidden/no assertion or timeout changed. Idle rerun388/388 PASS. Final additional handoff tests included392/392 PASS,44suites.
- Capture lifecycle5cases: stale first/adjacent results, failure cleanup, exactly-once release, RTL/cancel policy PASS.
- Preview state4cases: identity/readiness/reduced-motion/fit gates, wrong-source/boundary rejection, immutable atomic promotion and reverse mapping PASS.
- Android Canvas/native gesture/bitmap failure and mounted integration remain separate from these pure tests.

## Physical device — all NOT TESTED on M1.1
1 Upper corner;2 Lower corner;3 Slow forward;4 Fast forward;5 Slow reverse;6 Fast reverse;7 Partial/cancel;8 Mid-drag reversal;9 Repeated turns;10 First page;11 Last page;12 Adjacent loading delay;13 Capture failure;14 Uthmani light;15 Tajweed light;16 Uthmani dark;17 Tajweed dark;18 Background/foreground;19 ReturnHome;20 Progress retention;21 Reduced motion;22 System Back coexistence;23 Larger font/viewport;24 Long-session memory.

Every item is NOT TESTED because the new specification requires an installation approval boundary. Previous1010 passes are historical and do not satisfy this list. Scripted inputs must be identified as such, not human-finger certification. Actual visual inspection and physical performance are required for acceptance.

Final staging1011 build/manifest/signature/environment scan PASS. Exact source-map and native bytecode validation PASS. Seven initial compiled-kernel groups plus projected-winding/topology group =8groups PASS. No M1.1 install/device action performed; all physical cases remain NOT TESTED pending explicit approval. Final protected-source parity also PASS for the six recorded main application files. See acceptance report for final binary hash and reproducible commands.
