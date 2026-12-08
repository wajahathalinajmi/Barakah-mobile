# Staging account-deletion review and validation

NOT EXECUTED. Every operation below is **performed by the owner**. No Supabase project was contacted while preparing this source.
Production is forbidden. Exact allowed staging project: hskfztwamaogkvlmzxbf. Protected production: axbzivqsxvjwnrmvcocu.

## Prerequisites — performed by the owner
1. Confirm project reference in dashboard URL and CLI command arguments before EVERY hosted/destructive operation. Abort unless exactly hskfztwamaogkvlmzxbf.
2. Review function source, policies, FK constraints and this runbook. Use disposable synthetic A/B only. Never use real records.
3. Install a supported Supabase CLI and Deno outside the app dependency tree. Check `supabase --help`, `supabase functions deploy --help`, `supabase secrets set --help`; command syntax can change.
4. Verify asymmetric ES256/RS256 project JWT signing and discoverable JWKS. Legacy HS256 fails closed in this function; do not rotate keys merely to make this test work.
5. Inspect a fresh synthetic password-sign-in JWT LOCALLY without printing it. Confirm signed `amr` includes method password with a numeric Unix timestamp. `iat` alone is not password recency. Missing/old AMR is rejected; a refreshed token with an old password AMR must fail. Claims availability remains hosted-PENDING.
6. Review gateway: deploy this function with gateway JWT verification disabled ONLY because handler performs independent JWKS signature/issuer/audience/role/expiry/password checks. This permits signed expired missing-user status after lost responses. It does not permit unauthenticated deletion. Never expose a function before reviewing that boundary.

## Configuration/deployment — performed by the owner
From this mobile repository, after confirming exact staging identity:

    supabase functions deploy delete-account --project-ref hskfztwamaogkvlmzxbf --no-verify-jwt

Supabase supplies SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to hosted functions. Confirm via dashboard that the expected built-in secrets exist; NEVER copy them into app env, page, logs or Git. Do not print their values.
Set only the exact web origins needed (no wildcard, paths or trailing slash):

    supabase secrets set --project-ref hskfztwamaogkvlmzxbf DELETE_ACCOUNT_ALLOWED_ORIGINS=https://YOUR-REVIEWED-STAGING-HOST

No custom service key should be pasted into a terminal argument. If built-in secrets are unavailable, use the dashboard secret form in the correct staging project, not client code. Test CORS before publishing any page. The native client has no Origin header and is still bearer-authorized.
The pinned server SDK is now @supabase/supabase-js 2.118.0, matching the installed SDK used by offline cryptographic tests. Signature verification reuses Auth.getClaims with allowExpired and strictly permits ES256/RS256 with a kid; destructive expiry and recency checks remain in the handler. Pinned Deno imports are server-only; run `deno check supabase/functions/delete-account/index.ts` before deployment. Unit tests use an injected mocked admin and do NOT verify hosted signing/claims behavior.

## Two-account test — performed by the owner
1. Authenticate synthetic A/B independently and seed different tracker JSON and mutation receipts. Keep credentials/token strings only in protected local memory/store; never in reports.
2. Snapshot B's JSON/revision/receipts and A's owner UUID through authorized staging inspection.
3. Confirm both public FK definitions reference auth.users(id) with ON DELETE CASCADE. If either is absent, STOP; do not silently migrate or disable RLS.
4. Retain a still-unexpired old A JWT. Through the review app/page, explicitly confirm deletion after password sign-in. Verify fresh password AMR age <=300s, not just iat.
5. Verify A tracker/receipts/Auth removed, B exactly unchanged. Local requesting-device tracker/draft gone, other owners untouched; ordinary sign-out still retains their records.
6. Try an expired JWT, invalid signature, missing bearer, wrong origin, future/missing AMR and an extra client-supplied owner field. Existing-user deletion must fail without data changes.

## Anti-resurrection — performed by the owner
Using the old, still-unexpired, correctly signed A JWT, POST the existing atomic RPC with its exact argument names:

    POST <STAGING_URL>/rest/v1/rpc/apply_tracker_mutation
    Authorization: Bearer <OLD_A_JWT>
    apikey: <STAGING_PUBLIC_KEY>
    {"p_expected_revision":0,"p_mutation_ids":["<NEW_SYNTHETIC_UUID>"],"p_data":{"synthetic":"deleted-owner-probe"}}

Verify no A tracker/receipt is created. Capture sanitized SQLSTATE: expected foreign-key violation 23503 where the RPC attempts insertion against the deleted auth owner. If the gateway rejects earlier, that is useful access evidence but NOT proof of the FK path: record that distinction and perform the controlled isolated DB FK probe with synthetic UUID, never production. Direct INSERT/UPDATE/DELETE should remain permission-denied; do not grant access merely to test.

## Lost response / partial failure — performed by the owner
- Simulate response loss after a committed synthetic deletion using a local test proxy; retry statusOnly:true with the original signed credential. Missing account => deleted; no writes. Expired proof may establish missing status only.
- Existing account + statusOnly => 409 reauthenticate, no writes. A retry of destructive request still requires unexpired JWT and password AMR <=300s.
- Verify validated ON DELETE CASCADE constraints on both tracker tables before deploying. The function sends one Auth hard-delete request and PostgreSQL cascades both tables in the same transaction. Simulate Auth failure before commit and a lost response after commit. Verify 503 never displays success and retry reconciles an already-deleted owner. Race a synthetic sync with deletion and confirm neither tracker rows nor receipts survive.
- Auth deletion is hard deletion (`false` soft-delete option). Existing storage buckets/uploads are not part of current source; inspect dependencies before release.

## Offline devices — performed by the owner
- Start deletion, preserve marker/proof, drop response/network, restart. App must gate hydration/sync, show recovery, keep marker until owner-only cleanup succeeds.
- Reconnect; status-only missing check completes local cleanup without password. Expired proof cannot delete a still-existing account.
- Check an older second device that has NO deletion marker. Updated clients retain the last access proof for each known owner, check the signed status-only endpoint at app startup, on return to foreground, and after a sync authentication failure is confirmed, and clean only after a positive matching owner UUID. Test this path with A deleted on device 1 and A offline on device 2. A generic auth/network error must not erase data. Pause/background cancels checks. An older client, a device without a retained proof, or a retired signing key still needs support; do not claim universal remote wiping. Do not clear queues to hide this limitation.
- Airplane-mode/device checks are owner-performed; no device run is authorized for the implementation iteration.

## Rate limits / public launch — performed by the owner
Review Supabase Auth > Rate limits (password authentication, recovery/email limits), abuse controls and any available CAPTCHA. Auth limits do NOT establish a custom Edge Function per-owner rate limit. CORS is not rate limiting. Endpoint-level limiting/proxy protection needs owner configuration/review before public publication. No billing/service is created here.

## Backup and retention dashboard checks — performed by the owner
- Project Settings/Infrastructure: exact project, hosting region, plan and processor entity.
- Database > Backups: enabled backups/PITR, retention days, restore availability and plan restrictions. Record dates and retention without exporting private data.
- Logs/Logs Explorer and provider settings: actual retention and access controls, including Auth/Edge request logs; verify no request body/token logging.
- Auth: session/JWT lifetimes, signing algorithm, redirect/site URLs, SMTP/email provider and log retention.
- Storage: confirm whether user uploads exist and ownership/deletion dependencies.
- External hosting/CDN/prayer/content providers: retention, processor agreements and request logging.
- Document [BACKUP_RETENTION], [ACTIVE_RETENTION], [LOG_RETENTION], deleted-user handling after restore, operator/contact, audience and deletion URL. Do not invent values.

## Rollback — performed by the owner
Undeploy/disable the function and remove public controls if verification fails; never restore deleted users from production to undo a synthetic test. Deletion itself is destructive, not an application rollback. Preserve pending markers and protected proofs until the outcome is resolved. No production cutover is authorized by these instructions.

## Additional recovery checks — performed by the owner
- The deletion response now includes its authenticated owner UUID. Native and web callers must require a match before accepting success. Deploy matching review function/client versions; the B01 RPC protocol is unchanged.
- With B active, retain A's access proof and delete A elsewhere. Verify A's local tracker/draft/proof are removed and B's SQLite rows/session remain intact.
- Simulate a cleanup failure after server confirmation. UI must say server deletion was confirmed but local cleanup needs retry; it must not falsely say the server account remains active.
- Web pending proof is retained in sessionStorage, never password or refresh token. Reload after a lost response, use Retry, verify owner match and removal of the tab's pending proof after success. Closing the tab may lose the recovery proof; support remains necessary in that case.
- No live verification was performed by the implementation agent. Offline real-signature tests and Node-based Deno wiring shims do not replace hosted Auth/JWKS, database FK, gateway or actual Deno checks.
