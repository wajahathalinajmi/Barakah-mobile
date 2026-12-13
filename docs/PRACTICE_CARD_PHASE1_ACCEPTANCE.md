# Practice card — Phase 1 acceptance

Status: COMPLETE for content identity, manifest, eligibility and review export only.
Date: 9 November 2026 (Asia/Calcutta).
Branch: codex/practice-card-20261109. No commit/push performed in this phase.

## Created files

- src/features/practice/types.ts — ItemKey, ReviewStatus, VariantReview, Review discriminated union, Item, Collection, Manifest.
- src/features/practice/manifest.ts — parseManifest, isReview, isVariantReview, deeply frozen practiceManifest. Approved reviews require reviewerName and reviewDate in types; runtime requires nonblank name and a real ISO calendar date. Validation is structural, not scholarly accreditation.
- src/features/practice/morning-evening.manifest.json — explicit 34 immutable keys/aliases, seen-me-1, schema 1, morning26/evening24. Manifest/collections/items all draft; variant reviews unresolved; groups empty, item variantGroup null. No approval identity/date is added to actual content.
- src/features/practice/eligibility.ts — pure practiceEnvironment / resolvePracticeEligibility. Same two staging package identities and production identity as existing android.package contract. Unknown identity, disabled/ineligible Journey or malformed reviews denied. Production denies any draft manifest/collection/item/timing or unresolved variants. Staging draft eligibility requires draft label. Does not calculate timing, read preferences, render UI or authorize Supabase access.
- src/features/practice/morning-evening.lock.json — raw/canonical/identity/per-item SHA-256 locks.
- src/features/practice/version-lock-history.json — preserved initial version lock. Tests anchor the original history independently of current source/lock metadata; a new version must retain the original entry.
- scripts/practice/content-integrity.cjs — canonical serialization, digest and read-only verification of supplied content/manifest/lock/history.
- scripts/practice/export-review.cjs — offline input-only reader, writes ONLY the two authorized review documents; --check compares without writes. Never imports decisions automatically.
- docs/practice-review/morning-evening-review.md
- docs/practice-review/morning-evening-review.csv
- tests/practiceManifest.test.ts
- tests/practiceEligibility.test.ts
- tests/practiceContentLock.test.ts
- tests/practiceReviewExport.test.ts
- docs/PRACTICE_CARD_PHASE1_ACCEPTANCE.md (this report).

Updated existing Phase 0 document: docs/PRACTICE_CARD_DESIGN.md now contains an authoritative amendments section: core-only initial release, no Also available, reduced shared record fields, no intention changes on Undo, independent practice rule version. Historical proposals below it are explicitly superseded, not implementation authority.

## Validation actually executed

Commands used the installed Node runtime directly to avoid the repository's pnpm fallback wrapper argument behavior. Equivalent commands from project root:

    node node_modules/typescript/bin/tsc --noEmit
    node node_modules/jest/bin/jest.js --runInBand --runTestsByPath tests/practiceManifest.test.ts tests/practiceEligibility.test.ts tests/practiceContentLock.test.ts tests/practiceReviewExport.test.ts
    node node_modules/jest/bin/jest.js --runInBand
    node scripts/practice/export-review.cjs
    node scripts/practice/export-review.cjs --check

| Check | Actual result |
|---|---|
| Final TypeScript | PASS, exit 0 |
| Focused tests, initial run | 52/52 tests, 4/4 suites; 4.802 s |
| Focused tests, final corrected-source run | 52/52 tests, 4/4 suites; 3.180 s |
| Full native Jest, run ONCE | 456/456 tests, 53/53 suites; 14.409 s; no snapshots |
| Export deterministic check | PASS, 34 items; generated files match |
| Independent Python standard-library CSV parse | PASS, 34 rows; Arabic/translation/source exact; all six decision/change/citation/variant/reviewer columns blank |
| Protected tracked-file scope | PASS, git diff --name-only for assets/data, Home, Learn, Journey, services/state, app, Quran, Rewards, app.json, package.json and lockfile is empty |
| Source line endings | Tracked and working source both LF |

An initial TypeScript attempt rejected narrowing in the NEW manifest validator. It was fixed by retaining dictionary fields in the review predicate and a stable validated array reference for nested callbacks. No checks were disabled, no compiler config/dependencies changed. Final TypeScript/focused/full runs pass. No unresolved failing test remains.

## Source integrity evidence

Source: assets/data/morning-evening-adhkar-en.json (unchanged).
Raw SHA-256: eec053c4138bed6f3ec7dc3c0e06e926a935dca24663788e5b97a0bfb5f71896
Canonical SHA-256: df8e67da344f8fb4a4605fc36680c120098cdb1b7b58eef0904ce03a8701e82f
Initial history fingerprint: 1cfe34fc975c394b6e83ef0be871cd808963b940e842e43ccbbd6e2e25b30cef
Canonical serialization follows the Phase 0 UTF-8 sorted-object-key, array-order-preserving compact JSON definition; no Arabic normalization. Each item digest covers its complete source record, including counts/source and auxiliary fields.

Tests reject source order/text/count/source changes under unchanged lock, format-only raw changes, changed aliases/membership, unknown contentVersion and edited current hashes against retained version history. The baseline history fingerprint is independently anchored in the test; simply rewriting source + lock history must not be accepted under the original baseline. This is repository integrity/change-review protection, not a cryptographic publisher signature or religious validation.

## Verified versus not verified

Verified: exact current source-to-identity mapping, counts of collection memberships, schema review metadata requirements, pure eligibility truth cases, version locks, export text fidelity, TypeScript and native regressions.
Not verified / not implemented: Home rendering, actual environment adapter wiring, mounted card gating, window evaluation, source religious authenticity/citations/variants, scholarly timing, persistence/records/Undo/linking, device behavior or hosted readiness. No Phase 2 work.

Synthetic approved review objects appear ONLY in validator/eligibility tests with unmistakable TEST-ONLY labels; they do not approve a real record or impersonate a reviewer. All real review metadata stays draft/unresolved. Package identity or enabled Journey never changes review status.

## Open review gates

- Human reviewer must supply decisions, citation/variant mapping, reviewer identity and date before any actual approved manifest entry. Export columns start blank; no import/automatic approval tool exists.
- Core timing policy still needs review. Eligibility currently accepts a review metadata input only; no timing definition/calculation was added. Extended endpoint remains undecided/unset and disabled by the design amendments.
- Actual card/UI enforcement is Phase 4; this phase proves the pure gate denies draft production inputs, not that an unimplemented screen renders correctly.
- Future version changes need explicit contentVersion and retained history; original legacy count keys remain untouched.

## Safety / stop

No Home/Learn/Quran/Rewards changes. No B01/B02 protocol/rules/persistence changes. No source JSON edits. No dependencies installed. No network calls, secrets, devices, builds, installs, deployments, database operations or production configuration changes in Phase 1.

STOP. Await the user's explicit 'approve phase 2'.
