# B00 baseline work log

Scope: recover and validate existing source. No product code, database schema,
production data, deployment or signing identity changes.

## Source protection
Mobile remains in Downloads. A local repository is initialized on
codex/b00-baseline; no remote and no commit are authorized by this task.
Generated host projects, caches, IDE files, builds, APKs and signing material are
excluded. Custom native module sources and plugins are included. A source hash
manifest and independent validation copy provide a recoverable pre-commit record.
The snapshot excludes .git and generated artifacts; it contains public Supabase
configuration. It must not contain real accounts, tokens or signing keys.

## Changes
- Correct README navigation, paths and actual build/install behavior.
- Document architecture, known delivery constraints and visual-reference gate.
- Mount Profile and Tafsir with real hooks rather than calling component functions.
- Replace obsolete Profile tab-reset expectation with nested Analytics retention.
- Add synthetic day isolation, normalization, name deletion and day deletion tests.
- Replace the Learn direct-call/state mocks with mounted note CRUD, counters,
  evidence expansion, source links and saved-dua interaction tests.
- Declare Expo's already cached test-renderer 1.3.0 directly as a dev dependency.
- Limit Jest roots to tests, avoiding recursive build/dependency backup discovery.

## Validation
Initial existing run: 12 suites, 65 passed / 3 failed tests. Two failures were
invalid direct hook calls in Tafsir and one obsolete Profile expectation.
Updated run: results recorded in B00_VALIDATION.json after execution.
No old screenshot or source inspection is claimed as current pixel approval.

## Remaining gates
- Approved light/dark reference files are registered; live comparison is recorded in B00_DEVICE_VERIFICATION.md. Current Home does not conform; B04 implementation remains.
- Connected-device baseline smoke checks completed on the exact B00 artifact; full end-to-end coverage remains unverified.
- Source has no commit/remote backup yet; review before committing/publishing.
- A local isolated rebuild shares machine toolchain/dependency caches and does
  not prove fresh-machine reproducibility.
- B01 account/concurrency risks and B03 signing/permissions remain unchanged.

## Connected-device follow-up — 2026-10-25

See B00_DEVICE_VERIFICATION.md for the signed in-place update, both-theme Home
comparison, midnight/date retention and sampled nested-route checks. Exact
approved PNGs and checksums are stored in docs/design-reference and
VISUAL_REFERENCE.json. No runtime code changed.
