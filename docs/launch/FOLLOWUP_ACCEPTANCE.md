# Launch readiness follow-up — 27 November 2026

Branch: codex/launch-prep-20261119. This report supersedes the unresolved-implementation notes in IMPLEMENTATION_ACCEPTANCE.md. Work remains uncommitted/unpushed; no Supabase project was contacted. No raw credentials, private records or device storage were inspected. No builds, APK installs, deployments, migrations or new dependencies were performed in this follow-up. Public Google policy pages and installed SDK source/types were consulted.

## Result

Local implementation gaps are corrected and offline tests pass. **NOT YET END-TO-END / PRODUCTION ACCEPTED.** The original bans on Supabase access/deployment, builds and devices remain in force. These cannot honestly be replaced with unit-test claims.

| Previous gap | What changed / verified | Still pending |
|---|---|---|
| Other-device cleanup without deletion marker | Retain access-only owner proof in SecureStore; positive matching server account-gone response creates acknowledgement and invokes owner-scoped cleanup. Network/auth failures, wrong UUIDs and cancellations never erase data. Foreground-only startup/resume checks and a one-minute foreground interval; no background polling. Tested reconnect, foreground cancellation and A cleanup with B signed in. | Hosted/device acceptance. Old clients, intentional logout/missing proof and retired keys require support/reauthentication. |
| JWT/JWKS verification only mocked | Replaced separate jose import with pinned Supabase SDK 2.118.0 verification, matching installed tested SDK. Real WebCrypto ES256 and RS256 signatures, tampered tokens, expired status-only proof, missing/string-only AMR and HS256 rejection tested without network. | Real project signing algorithm, JWKS delivery and issued AMR shape remain unverified. Missing timestamped password AMR fails closed. |
| Function entry/runtime wiring unchecked | Executed actual entry wiring under a Node Deno-interface shim, with the real SDK and mocked HTTP. Verified JWKS signature and scoped tracker/receipt/Auth DELETE paths for one synthetic UUID; no listener/socket opened. | Actual Deno cold start, Edge gateway/CORS, hosted grants/FKs, two real Auth users and deletion behavior. |
| Cached callbacks/account switching | Native deletion machines now refresh their live owner binding. Exact owner must be echoed by the verified server response before accepting deletion. Tests reject mismatches and retain B's session during A cleanup. | Native live account-switch test. |
| Cleanup failure ambiguity | Machine retains known server-confirmation state; copy distinguishes server-confirmed deletion with failed local cleanup from failed authentication or an unconfirmed server request. | Real SQLite/SecureStore failure/restart rehearsal. |
| Reload after web response loss | Tab-scoped sessionStorage retains only pending credential + owner, never password or refresh token. Page restores Retry without making an automatic request; matching deleted-owner response clears pending proof. Behavior tested using the real page script with in-memory DOM/storage/fetch. | Rendered browser/assistive technology checks and configured hosted page. Tab closure still may require support. |
| Large text/browser rendering | Native controls remain naturally sized, >=44dp targets; web labels now also have >=44px click area. Existing markup tests pass. | Browser file preview was rejected by browser security policy; no alternate surface/localhost workaround attempted. Native 200%/TalkBack and share sheet remain untested. |
| Operator/contact/audience missing | Owner supplied Mohammed Wajahath Ali, wajahathalinajmi@gmail.com; practising Muslims, intended age 16+. Applied to drafts. Google publicly confirms Personal info → Political or religious beliefs category; mapping practice records there remains an app-data inference to review. | Legal/jurisdiction/children-policy, provider agreements and final Play Console declarations. 16+ is not universal age-consent certification. |
| Backups/retention/provider logging | Exact owner dashboard checklist retained. No fabricated values or private exports. | Owner-verified backup/PITR/log retention and restore/deleted-user policy. |
| Public endpoint abuse protection | CORS and strict bearer/signature/freshness controls retained. No false claim that CORS/Auth rate limits provide distributed function throttling. | Managed endpoint/global rate limits and deployment configuration; cannot be established from local source or configured under current restrictions. |

## Credential and safety details

- The extra status proof is an access token only, not a refresh token or spiritual record. Stored separately from the content-free deletion marker; never exported or logged. Proof index is written before token so interrupted writes do not create an unindexed credential.
- Successful intentional sign-out removes the added status proof while preserving tracker data, notes/drafts and pending mutations. The original signOut implementation is unchanged; an additive wrapper handles only the new proof cleanup. Unexpected session loss can retain proof for verified remote-deletion reconciliation. This preserves the original local-data policy without keeping an extra credential after deliberate logout.
- A proof cannot authorize destructive work merely because getClaims allows expiry: the handler independently enforces issuer, audience, role, subject, iat/exp and recent password AMR for destructive requests. Expired proofs can only establish that the same owner is already gone. Status responses include the authenticated owner UUID, checked by native and web callers.
- String-only AMR is explicitly supported as a possible SDK type, but cannot prove password recency; it is rejected. Hosted claims were not inspected. Legacy HS256 is not enabled or guessed, and no keys/Auth settings were changed.
- SDK version changed only in review server source; application package/config/lockfiles were not changed beyond the prior approved expo-file-system addition. Public web SDK remains pinned to 2.99.0 for its basic authentication flow.
- Auth deletion and explicit row deletes are separate admin calls, not an atomic database transaction. Partial failure is reported and recoverable; no migration or B01 protocol alteration was introduced.
- No code can safely treat network errors, expired sessions, missing proof or retired verification keys as proof of deletion. No universal remote/forensic wipe guarantee is made.

## Exact final validation

Application/test source was unchanged between the final consecutive runs. Existing tests/timeouts were not edited.

- pnpm typecheck: PASS, exit 0.
- Focused guarded Jest: 74/74 tests, 18/18 suites, 9.522s.
- Full run 1: 731/731 tests, 91/91 suites, 40.020s.
- Full run 2 immediately after run 1, cache not cleared: 731/731 tests, 91/91 suites, 41.961s.
- Both full runs used `pnpm exec node --require ./tools/launch/no-network.cjs node_modules/jest/bin/jest.js --runInBand --json --outputFile=<protected-temp-result>`. Socket and unmocked HTTP(S)/fetch access is blocked. SDK tests use generated synthetic keys/claims and mocked HTTP only, even where request strings resemble staging URLs.
- Protected hash audit: 166 files compared to base 63aadf968a14a478aedcefd132d79b4a70e5ac49, text CRLF normalized, binary unchanged. Zero unapproved mismatches; same six owner-approved exceptions. Original signOut function identical; additive wrapper explicitly disclosed above.
- Earlier follow-up full pair: 729/729 twice before the intentional-logout proof fix. Superseded by the final 731 pair. Initial new tests exposed incomplete mocks/lazy Expo globals and were corrected without changing existing test cases or application security checks.
- No hosted test, actual Deno check, native build/device render or public publication is claimed. Browser preview was blocked by file-protocol policy, not an application screenshot failure.

## Required next permissions and owner facts

The user's earlier explicit instructions forbid these operations. No permission is inferred from unit tests or this report:

1. Explicit approval for staging-only Supabase access and deployment of the reviewed function, exact project hskfztwamaogkvlmzxbf, with production axbzivqsxvjwnrmvcocu remaining protected. Then run the staged two-account, real JWT/AMR/JWKS, partial-failure, lost-response, CORS and FK anti-resurrection tests in STAGING_DELETE_RUNBOOK.md.
2. Explicit approval for a separate staging APK build/install and authorized device testing. Then verify SecureStore/SQLite/restart/offline behavior, real share sheet, font scaling and spoken accessibility. No production APK replacement.
3. Browser security currently blocks local file preview. Owner can perform the local rendered/screen-reader check manually; this agent did not route around the block.
4. Owner must supply verified backup/log retention, provider processing/hosting details, support turnaround, public/reset URLs, legal jurisdiction and audience/children-policy decisions. Only name, support email and intended audience were supplied; other placeholders remain deliberate.
5. Endpoint/global rate limiting, signing-key lifecycle and backup restore handling require hosted/operator configuration and validation. No paid infrastructure or production action is authorized.

## Changed files (branch cumulative)

- `package.json`
- `pnpm-lock.yaml`
- `src/features/profile/ProfileScreen.tsx`
- `src/services/localDatabase.ts`
- `src/services/noteDrafts.ts`
- `src/state/AppProvider.tsx`
- `docs/launch/DATA_SAFETY_DRAFT.md`
- `docs/launch/IMPLEMENTATION_ACCEPTANCE.md`
- `docs/launch/PRIVACY_POLICY_DRAFT.md`
- `docs/launch/PROTECTED_PATH_AUDIT.json`
- `docs/launch/STAGING_DELETE_RUNBOOK.md`
- `docs/launch/site/delete-account.html`
- `docs/launch/site/privacy-policy-draft.html`
- `src/features/account/AccountActions.tsx`
- `src/features/account/accountCopy.ts`
- `src/features/account/accountStatusProofs.ts`
- `src/features/account/deletionMachine.ts`
- `src/features/account/exportData.ts`
- `src/features/account/lifecycle.ts`
- `src/features/account/nativeDeletion.ts`
- `src/features/account/pendingDeletion.ts`
- `src/features/account/remoteDeletionCheck.ts`
- `src/features/account/signOutProofCleanup.ts`
- `src/features/account/startDeletionWatch.ts`
- `supabase/functions/delete-account/handler.ts`
- `supabase/functions/delete-account/index.ts`
- `supabase/functions/delete-account/verifyAccessProof.ts`
- `tests/accountActionsMounted.test.tsx`
- `tests/accountConfirmedCleanup.test.ts`
- `tests/accountDeletion.test.ts`
- `tests/accountDeletionServer.test.ts`
- `tests/accountDeletionWatch.test.ts`
- `tests/accountExportShare.test.ts`
- `tests/accountFunctionEntry.test.ts`
- `tests/accountLaunchDocuments.test.ts`
- `tests/accountNativeDeletionSafety.test.ts`
- `tests/accountOwnerCleanup.test.ts`
- `tests/accountPendingRecovery.test.ts`
- `tests/accountPendingStore.test.ts`
- `tests/accountProviderLifecycle.test.tsx`
- `tests/accountRemoteDeletion.test.ts`
- `tests/accountSignOutProofCleanup.test.ts`
- `tests/accountSignedProof.test.ts`
- `tests/accountStatusProofs.test.ts`
- `tests/accountWebRecovery.test.ts`
- `tools/launch/no-network.cjs`
