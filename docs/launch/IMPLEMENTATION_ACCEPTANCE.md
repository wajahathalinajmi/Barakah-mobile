> Historical first-iteration report. Current follow-up status and results are in [FOLLOWUP_ACCEPTANCE.md](FOLLOWUP_ACCEPTANCE.md). The notes below are updated where implementation changed.

# Launch preparation â€” account deletion, export and store drafts

Branch: codex/launch-prep-20261119, created from codex/practice-card-20261109 at 63aadf968a14a478aedcefd132d79b4a70e5ac49.

Status: implementation and offline validation COMPLETE for the requesting-device marker flow; server/publication/runtime acceptance PENDING. NOT approved for production launch. No commit, push, deployment, migration, APK build/install or device work was performed. The explicitly approved dependency was added with pnpm --ignore-scripts. No Supabase project was contacted, no privileged secret was read, and no production configuration was changed. Dependency resolution used the package registry/cache only.

## Per-item status

| Requirement | Source implementation | Verification / limits |
|---|---|---|
| Profile account actions and centralized copy | Implemented | Mounted warning/confirm/cancel tests; no native rendering |
| State machine and synchronous in-flight guard | Implemented | Pure tests for ordering, double taps, failures/retry and wrong-owner authentication |
| Fresh password sign-in | Implemented | Existing Supabase client used; owner UUID must match; actual hosted AMR availability PENDING |
| Freeze synchronization before deletion | Implemented | Existing dispose/abort path called; owner writer barriers skip queued work; already-running SQL drained before delete |
| SecureStore pending marker/startup gate | Implemented | Marker/index contain owner/version/status only; credential stored separately; startup gate prevents tracker construction |
| Lost-response and cleanup restart recovery | Implemented | Signed status proof plus serverConfirmed acknowledgement; no premature marker clearing |
| Owner-only tracker/draft/session cleanup | Implemented | SQLite mock tests and current-owner session guard; no whole DB deletion; native runtime PENDING |
| Ordinary sign-out | Preserved | Existing function byte-identical; mounted test confirms local wait/signOut without deletion freeze |
| Optional client-only JSON export | Implemented | Notes/large bodies, owner switch cancellation, metadata stripping, temporary-file cleanup and expo-sharing mocked tests |
| Accessibility/large text | Source requirements implemented | 48dp actions, labels, natural layout, recovery ScrollView/safe areas; no TalkBack/browser/200% runtime claim |
| delete-account Edge Function | Written for review only | Mocked admin handler tests; no Deno/runtime/JWKS/hosted test performed |
| Two-account/FK/lost-response/offline runbook | Written | Every hosted step marked owner-performed; no hosted result claimed |
| Verified-ownership web page | Written | Pinned public SDK; password sign-in and explicit confirmation; parser/static accessibility checks only |
| Privacy policy MD + HTML | Written as drafts | 14 sections; no E2E claims; unverified facts remain placeholders |
| Data safety draft | Written | Item/category/purpose/sharing/owner-verification matrix; sensitive religious practices flagged for current-form verification |
| Backup/retention | Owner checklist prepared | No backup export, retention verification or private record access |

## Exact validation

- `pnpm typecheck`: PASS, exit 0 on final application/test source.
- Focused: `pnpm exec node --require ./tools/launch/no-network.cjs node_modules/jest/bin/jest.js --runInBand --testPathPatterns=account --json --outputFile=<protected-temp>/barakah-launch-focused.json`: 48 passed, zero failed, 9 suites; Jest 11.460s (JSON span 11.444s).
- Full run 1: same guarded Jest invocation without the filter, output barakah-launch-final-1.json: 705 passed, zero failed, 82 suites, Jest 46.476s (JSON span 46.360s).
- Full run 2 immediately after run 1, no cache clearing: 705 passed, zero failed, 82 suites, Jest 43.562s (JSON span 43.525s).
- Existing tests/timeouts were not edited. No tests deleted or skipped.
- Test-process guard rejects socket connections, HTTP(S) requests and unmocked fetch. Mocked Request/Response and injected admin tests do not contact a project.
- `git diff --check`: PASS; only normal LF/CRLF conversion warnings for the dependency files.
- Protected hash audit: 166 paths checked against branch base. Zero unapproved mismatches. Detailed hashes in PROTECTED_PATH_AUDIT.json.
- Server and public page runtime deployment PENDING. Deno CLI was not available through command discovery; TypeScript checks the pure handler, while Deno-only pinned import resolution is explicitly not validated by native tsc.

Earlier failed attempts are not hidden: initial startup-gate integration caused 5 existing provider regressions and was corrected without editing their tests. A preliminary full run had 695 passed/1 failed due to the existing 5s Practice evidence timeout while other validation/source work was active; no timeout or Practice file was changed. New test typing/mock and lazy-import issues were fixed before the two final green runs. No final test failures remain.

## Protected-path exceptions

1. src/state/AppProvider.tsx â€” explicitly approved additive owner lifecycle/startup gate. Synchronization algorithms/RPC arguments remain unchanged.
2. src/services/localDatabase.ts â€” explicitly approved owner cleanup helper, deletion-only write barrier and drain. Ordinary writes unaffected.
3. src/services/noteDrafts.ts â€” explicitly approved owner draft cleanup helper and deletion-only writer barrier.
4. src/features/profile/ProfileScreen.tsx â€” two additive integration lines: import and AccountActions placement.
5. package.json â€” explicitly approved expo-file-system ~58.0.13, selected from installed Expo bundledNativeModules.json.
6. pnpm-lock.yaml â€” only its corresponding root importer entry; no unrelated dependency alignment.

All other audited files match, including trackerProtocol, trackerSession, trackerRepository, Journey rules, Quran, Rewards, prayerTimes, content assets and application configuration. No SQL or migration file changed. No other package was upgraded. pnpm reported existing deprecated transitive packages glob/inflight/whatwg-encoding; these were not changed.

## Security and compatibility decisions

- Requesting-device deletion uses the existing Supabase client. Reauthentication requires matching owner UUID; entering another account cannot authorize deletion of it or cleanup of its local data.
- Server now validates signatures through the pinned Supabase Auth SDK WebCrypto/JWKS path, then issuer/audience/role/subject/iat/exp/nbf. Actual writes require both unexpired JWT age <=300s and signed password-AMR timestamp within 300s (30s future clock tolerance). Refresh iat alone is insufficient. Missing AMR fails closed. Actual project-issued claims were NOT inspected. If password AMR is unavailable, deployment must stop. The smallest safe alternative is server-side password reauthentication against Supabase Auth with a required owner-UUID match; that changes password handling and requires separate review/approval. Token iat alone must never be substituted.
- Staging hostname is hard-gated in index.ts. ES256/RS256 only. HS256 is unsupported, not silently accepted. Owner must verify compatibility; do not rotate keys or weaken checks to obtain a pass.
- A signed expired token may request statusOnly for its own UUID. If missing, return deleted with NO mutation. If existing, return reauthenticate. Destructive retries always enforce expiry/recency. This small read-only extension is necessary after a lost response when the deleted user can no longer sign in.
- Content-free marker lives in SecureStore, indexed by owner; separate proof credential is not tracker data and is never exported/synchronized/logged. An acknowledgement bit is persisted only after server confirmation so a later cleanup/marker-removal failure is recoverable even if the proof was already removed.
- Server explicitly deletes tracker, then receipts, then hard-deletes Auth. These admin calls are NOT one transaction. A partial failure returns 503 with phase and no success claim. A concurrent pre-Auth write is ultimately removed by cascade; after Auth deletion the source FKs prevent resurrection. Hosted evidence remains owner-run.
- Existing source FKs in the website repository reference auth.users with ON DELETE CASCADE for both tables. That is NOT a live schema assertion.
- No service key in native/web code. Server reads its managed secret only at deployment/runtime; no secret value was accessed here.
- Web CORS uses an exact configured-origin allowlist; native no-Origin calls still require verified bearer credentials. CORS is not abuse protection. Auth rate limits do not prove custom function rate limiting.
- Export strips root _syncMeta, includes notes, snapshots one current owner, checks the live provider owner again before sharing, and deletes the temporary app-cache file in finally. User-shared copies leave app control. No export network call is made by the export function; unrelated ongoing app sync is unchanged.

## Honest remaining limits / launch blockers

1. No hosted Auth/JWT/JWKS/AMR, actual row deletion, real FK anti-resurrection, CORS or function privilege test was run.
2. No device/build/browser render was performed. File-system native linkage, share destination behavior, SecureStore restart recovery, large-font screens and spoken accessibility remain unverified.
3. A device WITH the pending deletion marker resumes cleanup on restart. Updated clients WITHOUT a deletion marker now use a retained access-only proof to obtain a matching authenticated account-gone attestation before cleanup. Generic auth/network failures never erase data. Older clients or missing/unverifiable proofs still need support; hosted/device verification is pending.
4. Signing-key retirement can prevent old proof verification. Recovery then requires owner support; never interpret a verification/network failure as deletion success.
5. Public web pending proof is now tab-scoped sessionStorage, so reload/retry can recover a lost response. No password, refresh token or normal persistent Auth session is saved. Tab closure or unverifiable proof can still require support.
6. Backups, logs, retained external copies and legal retention are unverified. Immediate active deletion does not promise immediate backup erasure or forensic local erasure.
7. No production-ready public rate-limit layer is configured. Owner must review abuse protection before publishing.
8. SDK/operator/public URL/audience/retention placeholders must be resolved. Native UI must not be released against an absent deletion function; a failed request freezes the requesting owner safely until resolved.

## Exact owner-only checklist

All hosted, secret-entry and destructive steps below are performed by the owner, never executed in this iteration:

1. Review source, the two approved exceptions, recovery semantics and cross-device limitation. Review the implemented no-marker attestation path and its remaining missing-proof/legacy-client limits.
2. Fill Mohammed Wajahath Ali, wajahathalinajmi@gmail.com, [BACKUP_RETENTION], [SUPABASE_URL], [PUBLIC_ANON_KEY], [APPROVED_RESET_REDIRECT_URL], [SUPPORT_TURNAROUND] and all remaining privacy/data-safety placeholders. Public page gets public configuration ONLY.
3. Inspect the exact staging project hskfztwamaogkvlmzxbf. Verify existing schema FKs, grants, policies and Auth dependencies read-only. Do not use production axbzivqsxvjwnrmvcocu.
4. Confirm actual signing algorithm and fresh-password AMR claims using synthetic credentials locally; do not print tokens or change signing settings.
5. Run Deno check and review pinned server dependencies. Follow STAGING_DELETE_RUNBOOK.md for staging-only deployment and managed function secrets; no service key copied to clients or Git.
6. Configure exact CORS origin(s), approved reset redirect, Auth rate limits and endpoint abuse protection. Verify no sensitive function/request logging.
7. Execute two-account, stale/malformed token, lost response, partial failure and old-JWT RPC/FK tests. Preserve B exactly; record genuine rejection paths rather than substituting permission failures for FK evidence.
8. Separately authorize/build a staging app and perform the native export/share, restart/offline recovery, account switch, font scaling and TalkBack checks. No build/install permission is inferred from this report.
9. Check actual backups/PITR, log retention, processor terms/regions and deleted-user handling after restore, using the dashboard checklist. No private exports required merely to fill the policy.
10. Review legal/audience/Data safety answers and publish only after separate deployment approval. This iteration authorizes no publication or production activation.

## Files created/changed

- `package.json`
- `pnpm-lock.yaml`
- `src/features/profile/ProfileScreen.tsx`
- `src/services/localDatabase.ts`
- `src/services/noteDrafts.ts`
- `src/state/AppProvider.tsx`
- `docs/launch/DATA_SAFETY_DRAFT.md`
- `docs/launch/PRIVACY_POLICY_DRAFT.md`
- `docs/launch/PROTECTED_PATH_AUDIT.json`
- `docs/launch/STAGING_DELETE_RUNBOOK.md`
- `docs/launch/site/delete-account.html`
- `docs/launch/site/privacy-policy-draft.html`
- `src/features/account/AccountActions.tsx`
- `src/features/account/accountCopy.ts`
- `src/features/account/deletionMachine.ts`
- `src/features/account/exportData.ts`
- `src/features/account/lifecycle.ts`
- `src/features/account/nativeDeletion.ts`
- `src/features/account/pendingDeletion.ts`
- `supabase/functions/delete-account/handler.ts`
- `supabase/functions/delete-account/index.ts`
- `tests/accountActionsMounted.test.tsx`
- `tests/accountDeletion.test.ts`
- `tests/accountDeletionServer.test.ts`
- `tests/accountExportShare.test.ts`
- `tests/accountLaunchDocuments.test.ts`
- `tests/accountOwnerCleanup.test.ts`
- `tests/accountPendingRecovery.test.ts`
- `tests/accountPendingStore.test.ts`
- `tests/accountProviderLifecycle.test.tsx`
- `tools/launch/no-network.cjs`
