# F2-M1.1 performance

New engine: no physical-device measurements yet. Frame counts, jank,p50/p95/p99, gesture latency, process PSS, peak memory, repeated-turn retention: NOT TESTED. No new APK installed; device state unchanged. Do not reuse1010 results as1011 benchmark.

Historical1010 reference only: sampled377frames8janky,p50=5ms,p95=8ms,p99=13ms,PSS274490KB. Historical two captures16,485,120bytes. These numbers are not new mesh results or guaranteed budgets. Prior Samsung gfxinfo returned aggregate summaries but no detailed CSV rows.

Implementation uses two decoded captures, fixed mesh/normal buffers, reused paths and no decode during drag. Bound8million pixels/texture permits theoretical64MB pixel storage across two images; that is an upper bound, not measured usage or a production target. Shader/path/GPU upload, clipping and main-thread geometry costs must be measured. Process PSS includes much more than bitmap storage.

Measurement tools: existing tools/b01-staging/mushaf-metrics.cjs (requires explicit reviewed build allowlist update before use), app-scoped gfxinfo reset/summary and meminfo. Collect baseline, prepared, cancellation, forward/reverse, after100turns and after leaving prototype. Record QA debuggable/minification settings, refresh rate/thermal state, exact APK hash, geometry/script/theme and scenario. Frame time is not touch latency. Long-run growth and memory-pressure recovery need separate evidence.

The staging-only metric collector allowlist is prepared for1011; syntax validation passed. No collection was performed on the phone in this iteration. APK installation approval is still required before running any device-reset/statistics/gesture operation. No metrics were invented or copied from1010 as new measurements.
