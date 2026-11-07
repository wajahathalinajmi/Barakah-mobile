# B02-B — Preferences, persistence and feature flags

Date: 2026-10-25. B02-B implemented and automated checks passed. B02-C and
B02-D have **not** begun. No Home recommendations are displayed yet.

## Scope and file inventory

Roots:
- M = `C:/Users/wasif/Downloads/Barakah-mobile`
- W = `C:/Users/wasif/OneDrive/Documents/ChatGPT/habit tracker`

Native additions:
- `M/src/config/featureFlags.ts`: canonical typed default-off resolver; separates
  cohort eligibility from personal opt-in.
- `M/src/features/journey/preferences.ts`: versioned namespace reader, sparse
  explicit preference writes, bounded expiring dismissals, forward-version guard.
- `M/src/features/profile/JourneyPreferences.tsx`: eligible-only Profile controls
  using existing panels, labels, typography and selection controls. Includes
  opt-in, category selection, morning/evening routine selection, saved counters,
  and optional Quran/dhikr/reflection time-window presets. These are app routine
  preferences, not assertions about prescribed Islamic timings.
- `M/scripts/build-web-journey.js`: reproducible vanilla-browser bundle from the
  canonical TypeScript flags/settings/time helpers. `--check` detects drift.
- `M/tests/journeyFlags.test.ts`
- `M/tests/journeyPreferences.test.ts`
- `M/tests/journeyPersistence.test.ts`
- `M/tests/journeySettingsUI.test.tsx`

Native modifications:
- `M/src/features/profile/ProfileScreen.tsx`: mounts the eligible-only settings.
- `M/src/types/tracker.ts`: documents optional `journey?: unknown`; existing
  normalizer continues preserving unknown JSON rather than discarding it.

Website additions:
- `W/spiritual-journey.js`: generated shared contracts and resolver; excludes
  recommendation engine/content catalogues, which are not needed in B02-B.
- `W/journey-web.js`: eligible-only Profile rendering and account-guarded writes.
- `W/tests/journey.test.cjs`: browser settings/flag/rollback/account guards.

Website modifications:
- `W/app.js`: Profile render/bind extension only; writes use existing `save()`.
- `W/auth.js`: read-only current-session flag boundary, invalidated on owner
  change; no second Supabase client, token export, or B01 protocol changes.
- `W/index.html`: loads shared settings/adapter before auth startup.
- `W/tests/tracker-auth.test.cjs`: current-session and old-owner boundary test.

Documentation: this report, `W/docs/B02_B_SCOPE_CHECK.json`, historical plan/audit
status pointers. Native report is mirrored under `M/docs/`.

## Storage and compatibility

No schema change, table, migration, RPC, new persistence service, or dependency.
Preferences and dismissals live in the existing owner-scoped tracker JSON:

```json
{
  "journey": {
    "version": 1,
    "preferences": {
      "enabled": true,
      "categories": {"quran": true},
      "windows": {"quran": [{"id":"evening","start":"18:00","end":"22:00"}]},
      "routines": {"morning":true,"counterIds":["existing-counter-id"]}
    },
    "dismissals": {"journey-v1|example": {"expiresAt": 1800000001000}}
  }
}
```

Absent values derive disabled defaults. Stored choices are sparse, preventing
unnecessary first-use conflicts between offline devices. Readers validate windows,
routine identifiers, lead time and dismissals. Invalid/future namespaces fail
closed; writes to unsupported versions throw rather than replacing user data.
Unknown fields in supported namespaces survive writes. Unrelated saves preserve
raw journey JSON through existing normalization and B01 adapters.

Dismissals use the B02-A recommendation ID, expire on read, and are pruned only
on explicit journey writes. At most 128 active records are retained, with expiry
bounded to 26 hours (covering a 25-hour local day). No timer/background cleanup.
Actual Home dismissal buttons belong to B02-C. No completion history is inferred
or added here. Existing timezone/context collection contracts remain unchanged.

Native writes go through `updateState`; web writes use existing `save()` /
`BARAKAH_PERSIST`. SQLite/browser outboxes, CAS/conflict handling, retries and
account boundaries remain B01's responsibility. Independent edits merge; genuine
same-field conflicts retain the existing B01 conflict behaviour. No silent
last-writer overwrite was added. Counter selections are a bounded ordinary array;
concurrent edits to that same selection can require conflict review.

## Authoritative flag resolution

Named output: `spiritualJourneyEnabled` in `M/src/config/featureFlags.ts`.
Shipped release configuration is frozen `{policy:'off',developmentOverride:false}`.
No environment-variable, local-storage, URL, user-metadata or production UI
control can change this shipped policy. The browser file is generated from the
same resolver; regeneration is required when policy changes.

The resolver first requires a hydrated/supported current owner, matching session
owner, finite clock and unexpired session. Then:

| Policy | Eligibility |
| --- | --- |
| `off` or unknown | Nobody |
| `development` | Actual dev runtime AND explicit code/test override |
| `test-accounts` | Matching bounded admin-owned `app_metadata.barakahJourney` grant |
| `eligible-users` | Authenticated eligible owner; future general-availability policy |

Eligibility alone does not opt anyone in. Effective enabled state additionally
requires the owner's explicit `preferences.enabled === true`. Categories/routines
are separate explicit choices. Future-version settings cannot enable the flag.

Beta grant shape (documentation only; **no grant was assigned**):
`{ownerId: '<auth-user-id>', enabled: true, verifiedAt: <epoch-ms>, expiresAt: <epoch-ms>}`
in `user.app_metadata.barakahJourney`. It must belong to the current owner, start
no later than now, expire after now and span at most 24 hours. `verifiedAt` is an
admin-attested timestamp, **not proof that this client just performed a fresh
network verification**. Never put grant controls in editable `user_metadata`.
Grant renewal/revocation requires an authorized admin flow; none was introduced.

Flags gate UI, not authorization. Client-side code is inspectable; private data
and privileged operations must still be protected by Supabase RLS/server checks.
No privileged capability or database access is granted by this flag.

## Enable / disable / rollout

1. Developer testing: deliberately edit canonical release policy to `development`
   and set developmentOverride true in a development build; native also checks
   `__DEV__`, web checks localhost loopback origin. Sign in, hydrate and opt in via
   Profile. Do not ship those edits as a production release policy.
2. Closed beta, after separate approval: choose `test-accounts`, authorize short
   admin grants for approved testers, regenerate the web bundle and produce the
   approved release. Users must still opt in. This step was not performed.
3. Percentage rollout is not implemented; do not infer it from test-account support.
4. General availability would be an explicitly approved policy change to
   `eligible-users`, still respecting individual opt-in/settings.

Generate/check from M:
`node scripts/build-web-journey.js "<W>/spiritual-journey.js" [--check]`.
Use the installed runtime/package scripts in this environment.

Rollback: set canonical policy `off`, regenerate browser output and distribute an
approved update. No saved preferences, Quran progress, intentions or dhikr records
are deleted. User opt-out is immediately reflected by the resolver on that device.
Other offline devices receive settings only when existing synchronization resumes.

**No instant remotely controlled kill switch exists.** Existing APKs and cached
web pages need an update/reload; cached eligible grants fail closed at session or
grant expiry. Revocation is not guaranteed instantaneous offline. If an immediate
online kill switch becomes mandatory, the smallest additional design is a bounded,
read-only remote allow/deny document that can only narrow local policy, with a
short cache TTL and fail-closed stale behaviour. That requires separate approval;
no remote-configuration service was added here.

## Disabled and enabled behaviour

Disabled: no Profile controls for an ineligible release, no engine invocation,
Home change, new task, timer or notification. Existing services continue unchanged.

Enabled policy: eligible Profile settings are available; opt-in controls the
resolver output. **Engine-to-Home integration is intentionally absent until
B02-C.** Consequently an enabled resolver in this milestone does not yet display
recommendations. No recommendation notifications exist or were scheduled in either
state, so there is no notification task to cancel. Future notification work must
consume the same effective flag and recheck it before scheduling/delivery.

## Actual validation

Commands used the installed Node runtime, directly invoking the repository's
TypeScript and Jest binaries (equivalent to native package scripts):

- Native `tsc --noEmit`: PASS, zero errors.
- Complete native Jest suite: **291 tests passed / 28 suites**, zero failures,
  zero snapshots. Previous B02-A baseline was 232 tests / 24 suites; B adds
  59 tests / 4 suites. Final run: 7.373 seconds.
- Website `node --test tests/*.cjs`: **49 passed**, zero failures/skips.
  Includes 10 new journey tests and one new current-session auth boundary test.
- Generator `--check`: PASS, browser bundle matches canonical TypeScript.
- Native scope hashes: 99 original src/app/tests files checked; only the Profile
  screen and tracker type declaration changed. Original Home, B01 implementation,
  navigation, Quran renderer and B02-A engine files are unchanged. See scope JSON.

Coverage includes defaults, opted-in/eligible distinction, owner/session mismatch,
expiry, invalid/admin/editable metadata, dev guard, offline deterministic fallback,
rollback immutability, corrupt/future JSON, sparse first-use merge, independent
B01 client conflict/reload, offline local restart, synthetic account isolation,
mounted settings interactions, stale callback rejection, escaped web user content,
window selection, dismissal limits/expiry and existing regression suites.

Initial type errors and component test-harness failures were corrected before the
final run. No failures remain in the final commands above.

## Limitations / acceptance

B02-B implementation and local automated acceptance: complete. This is not B02-C,
B02-D, physical-device acceptance, production readiness, or full B02 completion.

- No APK built/installed; no live screenshot or light/dark pixel parity claim.
  Settings reuse existing theme-aware controls and accessible labels. Eligible
  beta UI still needs device/web viewport and larger-text validation in B02-D.
- Existing production B01 RPC readiness remains a rollout prerequisite. There is
  no staging project; synthetic B01 tests do not verify deployed RLS or real
  two-account cross-device Supabase operation.
- Actual server grants, session renewal, remote revocation and distributed kill
  switch behaviour were not exercised against production.
- Preferred windows offered by Profile are explicit presets; the engine contract
  also supports validated custom windows. No timezone setting or prayer algorithm
  was duplicated. B02-C must use actual current service timezone/context.
- Dismissal storage is ready, but no Home action invokes it until B02-C.
- No production data, Supabase configuration, signing, Android build configuration,
  auth ownership rules or database schema was modified. No deployment occurred.

Next milestone, only after approval: **B02-C**, connect real current context and
this effective flag to existing Home components while preserving approved layout.
