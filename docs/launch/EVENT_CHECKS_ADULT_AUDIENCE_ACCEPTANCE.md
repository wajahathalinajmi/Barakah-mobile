# Event-based account checks and adult audience — acceptance

Date: 2026-11-27. Branch: `codex/launch-prep-20261119`.
Status: local implementation and regression validation PASS. No hosted/runtime acceptance is claimed.

## Completed

1. Removed the one-minute foreground interval. Account-gone checks run at startup while active, on return from inactive/background to active, and on a confirmed sync authentication failure while active. No periodic or background polling remains. In-flight work is cancelled on background/stop; a foreground/auth event arriving during a settling cancelled request queues a fresh check. Stopping drops queued work.
2. Existing protected B01 callbacks expose generic error strings, not HTTP status. An additive AppProvider hook uses the existing Auth SDK `getUser` with the captured access token after a sync error. Only a current-owner/current-controller/current-token 401/403 emits the check event. Concurrent probes are guarded per owner. Missing adapters, network exceptions, other statuses, stale tokens and account switches do not emit it. No B01 adapter or failure policy was changed.
3. Deletion still requires a positive authenticated response naming the matching owner. Errors, timeouts, invalid credentials and unknown/present responses never establish deletion. Owner-scoped cleanup and ordinary sign-out behavior remain unchanged. The existing 8-second HTTP abort timeout remains; it is not a recurring check.
4. Changed the current privacy policy Markdown/HTML, Data safety draft and deletion page to adults 18+. Sign-up alone displays “This app is for adults (18+)” using the existing inline-copy/Text conventions. No age verification or new account fields were added.
5. Privacy policy explains that other devices clean up on their next successful account-gone check and offline devices retain local data until that check can confirm deletion. Historical reports describe their historical implementation; this report supersedes their interval/audience descriptions.

## Files changed in this follow-up

- `src/features/account/startDeletionWatch.ts`
- `src/features/account/syncAuthFailure.ts` (new)
- `src/state/AppProvider.tsx` (additive sync-auth notification hook)
- `app/(auth)/sign-in.tsx` (sign-up notice only)
- `tests/accountDeletionWatch.test.ts`
- `tests/accountSyncAuthFailure.test.ts` (new)
- `tests/accountSyncAuthTrigger.test.tsx` (new)
- `tests/adultAudience.test.tsx` (new)
- `docs/launch/PRIVACY_POLICY_DRAFT.md`
- `docs/launch/site/privacy-policy-draft.html`
- `docs/launch/DATA_SAFETY_DRAFT.md`
- `docs/launch/site/delete-account.html`
- `docs/launch/STAGING_DELETE_RUNBOOK.md` (current check-trigger wording)
- `docs/launch/PROTECTED_PATH_AUDIT.json`
- This report and `followup-focused-results.json`, `followup-full-run-1.json`, `followup-full-run-2.json`.

Existing launch-prep changes remain uncommitted; no merge, push or deployment was performed.

## Validation

Commands (from the mobile repository):

```powershell
pnpm typecheck
pnpm exec node --require ./tools/launch/no-network.cjs node_modules/jest/bin/jest.js --runInBand tests/accountDeletionWatch.test.ts tests/accountSyncAuthFailure.test.ts tests/accountSyncAuthTrigger.test.tsx tests/adultAudience.test.tsx --json --outputFile=docs/launch/followup-focused-results.json
pnpm exec node --require ./tools/launch/no-network.cjs node_modules/jest/bin/jest.js --runInBand --json --outputFile=docs/launch/followup-full-run-1.json
pnpm exec node --require ./tools/launch/no-network.cjs node_modules/jest/bin/jest.js --runInBand --json --outputFile=docs/launch/followup-full-run-2.json
git diff --check
```

- TypeScript: PASS, exit 0.
- Focused: 18/18 tests, 4/4 suites, 11.222s.
- Full run 1: 746/746 tests, 94/94 suites, 60.576s.
- Full run 2 immediately afterward without clearing cache: 746/746 tests, 94/94 suites, 50.865s.
- No skipped or failing tests in either full run.
- Initial focused run found a circular-ref serialization error in the new mounted notice test. The assertion was corrected to query mounted text nodes; application behavior did not need changing. Final focused and both full runs are green.
- Network-denial preloader used for Jest: all hosted calls mocked; no real hosted authentication or account-status request executed.
- Hash audit: 166 paths compared against `63aadf968a14a478aedcefd132d79b4a70e5ac49`; SHA-256 of Git object versus working bytes, CRLF normalized for text. Zero unapproved mismatches. Original signOut function identical.
- Latest authorized exception: sign-up screen notice. Previous exceptions retained: package.json, pnpm-lock.yaml, ProfileScreen.tsx, localDatabase.ts, noteDrafts.ts and additive AppProvider.tsx lifecycle hooks. Package/lock files were not modified by this follow-up. B01/B02 implementations, Home, Quran, Rewards, prayerTimes and assets/data remain protected.
- `git diff --check`: PASS; Git only warned about existing package/lock LF-to-CRLF handling.

## Verified versus pending

Verified locally: mounted sign-up behavior; lifecycle event/cancellation behavior; confirmed-auth filtering and account-switch safety; no timer checks after elapsed foreground time; existing deletion failure/security regressions; draft audience/cleanup wording; TypeScript and protected-file boundaries.

Not verified here: real Auth/server responses, deployment, device startup/resume or visual/font-scale appearance. No hosted access, secrets, database changes, builds, installs, devices or deployments were used. Existing retention/legal placeholders remain unresolved and were not invented. Nothing was refused; no production approval is implied.
