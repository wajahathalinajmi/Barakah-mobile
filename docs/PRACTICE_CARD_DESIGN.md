# Practice card — Phase 0 design

**Status: COMPLETE — design only; implementation NOT authorized.**
Date: 9 November 2026, Asia/Calcutta.
Branch: `codex/practice-card-20261109`, base `22a2a4c`.
Root for every relative file path: `C:/Users/wasif/Downloads/Barakah-mobile/`.
Only this document is created. No commit, application code changes, automated tests, builds, deployments, migrations, installations or device validation.

## Phase 2 authorization amendments — 9 November 2026

Supersedes conflicting historical fallback/window proposals below. CORE same-day only: morning Fajr inclusive to Sunrise exclusive; evening Asr inclusive to Sunset exclusive, with flagged Maghrib proxy only for unusable Sunset input as specified in Phase 2 acceptance. No clock-based fallback: unusable dependent schedule returns no window. Extended data endpoint=unset/enabled=false, never evaluated; no Also available, yesterday/tomorrow anchors, midnight-crossing, or before-sleep logic in this phase. Only pure definitions/evaluation, draft timing-review eligibility adapter, offline timing-review export and new tests are authorized. No Home/Learn/UI/persistence/network work.

## Phase 1 authorization amendments — 9 November 2026

This section supersedes conflicting proposals below; the original Phase 0 analysis is retained as history.

- Initial release CORE WINDOWS ONLY. Extended tiers remain a future data design, endpoint unset and disabled. No yesterday-anchor/midnight-crossing implementation now.
- No Also available row.
- Shared practice record excludes confirmedAt, start/end instants and timingBasis. Keep localDate, windowId, contentVersion, scope and variantChoices. Re-evaluate the historical claim-envelope proposal under these reduced fields in Phase 3; it is not implemented/settled here.
- Undo NEVER modifies an intention, removing the automatic intention-undo requirement and related provenance proposal.
- practiceRuleVersion is independent from B02 ruleVersion; B02 stays unchanged.
- Phase 1 only: identities, all-draft manifest, review/eligibility validation, locks, offline review export and tests. No UI, persistence, windows, Home/Learn or source-content edits.

## Decisions and release gates

One card after HomePrayerSection and before Intentions; morning/evening first; bedtime and after-Salah later. Explicit confirmation only. No new metrics, dependencies, tables, network calls or notification system. Preserve Quran, Rewards, streak definitions and B01/B02 protocol internals.

Canonical Journey policy remains OFF. Reuse its owner/session eligibility; release eligibility is not religious-content approval. Initial manifest and timing definitions are draft. Only the user can set review=approved. Staging draft preview needs visible 'Draft - not yet reviewed'; production renders only approved collection/items AND approved timing guidance. User approval is a publication decision, not fabricated scholarly accreditation.

**User decision received:** keep BOTH evening extended endpoints (Isha start / one-third of the night) undecided for scholarly review. No endpoint is selected automatically. Extended draft testing may be on in staging only after an explicit test scenario chooses an endpoint; no executable policy is added now.

**Engineering gates:** deterministic record identity does not automatically merge different timestamps under B01; safe intention undo cannot be guaranteed by a string log; a literal B02 ruleVersion bump conflicts with protected internals. Sections 4–6 explain alternatives. These are not silently resolved by implementation.

## 1. Verified state

Source inspection only; no fresh database/runtime verification and no secrets/account records read.

| Claim | Verified finding and files |
|---|---|
| Active architecture | `package.json`, `tsconfig.json`, `app/_layout.tsx`: Expo 58, RN 0.88.1, strict TypeScript, Expo Router. Not the website/legacy Java project. |
| Home order | `app/(tabs)/index.tsx` -> `src/features/home/HomeScreen.tsx`: header, HomePrayerSection (prayer card AND six-entry timetable), Intentions, Quran, dhikr, Hadith, gentle note, conditional sync status. Five tabs in `app/(tabs)/_layout.tsx`. |
| Existing recommendations | `src/features/journey/homeIntegration.ts::homeJourney` picks first per slot, not primary. `dhikrCard` swaps the dhikr panel to morning/evening. |
| Engine/time | `journey/engine.ts::recommend`, `rules.ts`, `selectors.ts`, `timeContext.ts`, `types.ts`. Deterministic core. Default clock windows 05:00–11:00 / 17:00–22:00; not prayer-relative. |
| Completion gap | `types.ts` accepts Completion/LastDhikr but `useSpiritualJourney.ts` supplies neither. `selectors.ts::routineEvidence` infers collection completion from all counts. A same-day note suppresses reflection. Neither is explicit practice confirmation. |
| Intention linkage gap | `preferences.ts` reads linkedHabitIds; selectors suppress when that daily habit is done. `profile/JourneyPreferences.tsx` has no link editor. No automatic completion-to-log writer exists. |
| Namespace | `journey/preferences.ts`: journey.version=1, defaults off, unknown fields preserved, unsupported version fails closed. Dismissals require journey-v1 prefix, max 128 live entries and expiry within 26h. |
| Adhkar | `assets/data/morning-evening-adhkar-en.json`, `learn/adhkarLibrary.ts::routine`: 34 records; type0=16 shared, type1=10 morning, type2=8 evening; 26/24 collection memberships. Stable identity currently mode/order only. No source edition, formal review status, catalogue version or variant-group model. |
| Hadith wording | Raw hadith_text exists in 33 records but AdhkarCard does not render it. Optional hadith_english_text is supported by the component but populated in ZERO bundled records. No English hadith may be invented. |
| Other content | `assets/data/open-dua-0.0.4.json`: schema 2.0.0/data 0.0.4, bedtime chapter-000028=13 entries, after-Salah chapter-000025=8. All 792 references arrays traversed are empty. Numbered Hisn references do not establish independent grading. `learn/library.ts::entrySegments` preserves nested instructions/variations, but no mutually exclusive selection/completion semantics. |
| Counts/UI | `learn/DhikrSection.tsx::AdhkarCard` writes adhkarCounts[localDate()][mode-order], shows percentage and inferred collection tally. These presentations cannot be reused unchanged in new practice context. |
| Intentions/metrics | `types/tracker.ts`: habits[] and logs[date][id]='done' or ''. `home/homeData.ts::streaks`, `rewards/rewardsData.ts::rewardSnapshot`, `profile/profileData.ts::analyticsSnapshot` derive existing metrics from logs. |
| Persistence | `services/localDatabase.ts`, `trackerRepository.ts`, `trackerSession.ts`, `trackerProtocol.ts`, `trackerCloud.ts`, `state/AppProvider.tsx`: owner JSON snapshot, stable mutation journal, revision/receipt RPC. Additive counter deltas; scalar CAS conflicts. No practice/Journey tables. |
| Unknown JSON | normalizeTrackerState spreads unknown root fields; toSharedTrackerState retains them except local _syncMeta. This supports additive namespace design, but downgrade tests are still required. |
| Prayer source | `services/prayerTimes.ts::fetchPrayerTimes`: AlAdhan timingsByCity; validates Fajr/Sunrise/Dhuhr/Asr/Maghrib/Isha, returns raw timings and timezone. Sunset not validated. Home holds today/tomorrow schedules only; no durable cache. |
| Notifications | None found in application source/dependencies: no permission flow, scheduler, push token or quiet hours. Foreground timers are not notifications. |
| Flag | `config/featureFlags.ts::resolveJourneyFlag`: matching owner, session expiry, supported state, release policy and user opt-in. Canonical off. `scripts/ci/prepare.cjs` may enable eligibility only in verified staging build copy. No immediate remote kill switch. |

Existing tests inspected, NOT executed: journeyEngine/Selectors/TimeContext/Preferences/Persistence/Flags/Home/HomeUI/Hook/SettingsUI/LearnNavigation; stagingJourneyBuild; trackerSync/Cloud/Preservation. Files are under `tests/` with `.test.ts`, `.test.tsx` or `.test.js` extensions as present.

### Public provider inspection

Five unauthenticated read-only requests on 9 November 2026 used synthetic Mumbai, India / 09-11-2026, not a user's saved location. Endpoint: `https://api.aladhan.com/v1/timingsByCity/09-11-2026?city=Mumbai&country=India&method=<id>`.

| Supported method | HTTP/provider code | Sunset | Maghrib | Timezone |
|---|---|---|---|---|
| 3 MWL | 200/200 | 18:02 | 18:02 | Asia/Kolkata |
| 1 Karachi | 200/200 | 18:02 | 18:02 | Asia/Kolkata |
| 2 ISNA | 200/200 | 18:02 | 18:02 | Asia/Kolkata |
| 4 Umm Al-Qura | 200/200 | 18:02 | 18:02 | Asia/Kolkata |
| 5 Egyptian | 200/200 | 18:02 | 18:02 | Asia/Kolkata |

Sunset is present for all five in this sample, NOT proven for every date/location/high-latitude response. Validate at runtime. Public documentation inspected: https://aladhan.com/prayer-times-api . These provider probes/digest calculations are document research, not application or test-suite execution. No Supabase request was made.

## 2. Window model — DATA, all draft

Proposed `src/features/practice/windowDefinitions.ts`: windowId, definitionVersion, collection, anchor expressions for core/extended tiers, review status, selectedExtendedEnd (initially unset), stagingExtendedDefault, display precedence and fallback. Pure evaluation in windows.ts; religious policy separate from calculation mechanics.

| ID | Core (user-supplied draft proposal) | Extended (draft) | Activation |
|---|---|---|---|
| morning | Fajr inclusive to Sunrise exclusive | Sunrise to Dhuhr start | Per-window enable; reviewed timing policy |
| evening | Asr inclusive to validated Sunset exclusive | Sunset to Isha OR first-third endpoint | Neither endpoint chosen; explicit review decision required |
| before-sleep | User-set local time to next Fajr | None initially | Phase 5; OFF until a time is explicitly set; not inferred from Isha |

Draft first-third arithmetic: sunset + (nextFajr - sunset)/3. Both night anchors and interpretation require review; do not silently choose last-third or Isha-to-Fajr. No implementation yet.

### Instances, fallback and overlap

- Half-open intervals [start,end). One instance spans core+extended; start date in its origin IANA zone owns the instance. Midnight does NOT create a second confirmation or reset an overnight instance.
- Required logical key `${localDate}|${windowId}` uses window START date. Preserve origin zone and exact start/end instants/version; no rewriting history on travel.
- Consume Home's already-fetched schedules; no extra network calls or new prayer service. Need tomorrow Fajr for third/night/bedtime boundaries; an evening begun yesterday requires yesterday anchors or a previously captured valid window snapshot. Home currently has no yesterday input/durable cache. Never substitute today's sunset for yesterday's.
- Validate Sunset independently. Missing Sunset may use valid Maghrib ONLY as an explicitly flagged draft proxy under supplied policy. Production proxy acceptance requires approval; equality in the sample is not a guarantee.
- Missing/stale/contradictory schedule: existing 05:00–11:00 / 17:00–22:00 app-clock fallback, visibly 'Approximate times', only under an approved fallback policy; no claim of source core/extended tier. No fallback for unset bedtime.
- Clock evening fallback does not reconstruct an overnight window after 22:00. With no yesterday evidence after midnight, hide that extended card and record nothing; preserving history is not permission to invent anchors.
- No negative record on expiry. Missing location/timezone/high-latitude values never fabricate religious times. Do not select an unconfigured astronomical convention.
- DST: reuse prayerInstant/IANA instants; its ambiguous/nonexistent wall-time result is null. Use approved fallback/no-card, not a guessed occurrence. An ambiguous user bedtime requires a choice.
- Travel: freeze origin date/zone for started records; re-evaluate new context. Same date/window in another zone is an identity collision needing review, not permission to overwrite it or automatically assign another religious obligation.
- Proposed UX overlap: retain currently opened practice; otherwise explicitly enabled bedtime, then evening, then morning. One primary card plus ONE quiet 'Also available' row (opens choices if needed). This is a display proposal for user approval, not religious precedence. Separate instances keep separate confirmations.
- Core-only/core-plus-extended per window. Extended draft testing only in staging; absent endpoint blocks exact extended evaluation. User left the endpoint undecided. Do not choose one just to get a test screen.

## 3. Content identity and manifest

Assign immutable opaque item keys ONCE, not generated from future array positions. Shared type0 has ONE key and two memberships. Preserve explicit legacy aliases forever; no changes/migration to adhkarCounts keys. Proposed contentVersion `seen-me-1`, manifestSchemaVersion=1. All initial review values draft.

| itemKey | Legacy morning alias | Legacy evening alias |
| `seen-me-item-0001` | `morning-1` | `evening-1` |
| `seen-me-item-0002` | `morning-2` | `evening-2` |
| `seen-me-item-0003` | — | `evening-3` |
| `seen-me-item-0004` | `morning-4` | `evening-4` |
| `seen-me-item-0005` | `morning-5` | `evening-5` |
| `seen-me-item-0006` | `morning-6` | `evening-6` |
| `seen-me-item-0007` | `morning-7` | — |
| `seen-me-item-0008` | — | `evening-8` |
| `seen-me-item-0009` | `morning-9` | — |
| `seen-me-item-0010` | — | `evening-10` |
| `seen-me-item-0011` | `morning-11` | `evening-11` |
| `seen-me-item-0012` | `morning-12` | — |
| `seen-me-item-0013` | — | `evening-13` |
| `seen-me-item-0014` | `morning-14` | — |
| `seen-me-item-0015` | — | `evening-15` |
| `seen-me-item-0016` | `morning-16` | `evening-16` |
| `seen-me-item-0017` | `morning-17` | `evening-17` |
| `seen-me-item-0018` | `morning-18` | `evening-18` |
| `seen-me-item-0019` | `morning-19` | `evening-19` |
| `seen-me-item-0020` | `morning-20` | `evening-20` |
| `seen-me-item-0021` | `morning-21` | `evening-21` |
| `seen-me-item-0022` | `morning-22` | `evening-22` |
| `seen-me-item-0023` | `morning-23` | — |
| `seen-me-item-0024` | — | `evening-24` |
| `seen-me-item-0025` | `morning-25` | — |
| `seen-me-item-0026` | — | `evening-26` |
| `seen-me-item-0027` | `morning-27` | — |
| `seen-me-item-0028` | `morning-28` | `evening-28` |
| `seen-me-item-0029` | `morning-29` | `evening-29` |
| `seen-me-item-0030` | — | `evening-30` |
| `seen-me-item-0031` | `morning-31` | — |
| `seen-me-item-0032` | `morning-32` | — |
| `seen-me-item-0033` | `morning-33` | — |
| `seen-me-item-0034` | `morning-34` | `evening-34` |

Counts read via manifest aliases at instance startDate. Legacy counts have no timezone/content/variant provenance; they do not establish explicit confirmation. New practice context must override localDate counting across midnight without changing the direct Learn route's baseline behavior.

### Manifest schema

Item: itemKey, collections, legacyAliases, sourceRecordOrder, sourceReference (verbatim existing value or absent), sourceLocator, sourceDigest, variantGroup, review=draft|approved, reviewNote, contentVersion. Collection: ordered members, full-vs-selected scope, review, timing-policy reference. Separate variantReview=unresolved|reviewed-none|reviewed-groups: null variantGroup is NOT proof there are no alternatives.

Only user-supplied review establishes groups/choices/counts. Groups specify member IDs and cardinality; never label one option 'the correct one' or require all alternatives. Unknown variant mapping blocks claims of full reviewed collection. Staging may preview unresolved draft material for review, not call it approved.

No reviewer name, source edition, hadith grade, translation or missing English hadith is fabricated. A similar item in another catalogue is not permission to transfer a citation.

Bedtime/after-Salah manifests reference OpenDua dataset version, exact existing entry ID, chapter-000028/chapter-000025, stable variation/step locator and source digest. Enumerate actual IDs later; do not invent them. Keep draft and uncited until user supplies review. Existing general Learn library is preserved; broader production hiding needs separate scope approval.

### Hash/version lock

Current raw file SHA-256: `eec053c4138bed6f3ec7dc3c0e06e926a935dca24663788e5b97a0bfb5f71896`.
Canonical SHA-256: `df8e67da344f8fb4a4605fc36680c120098cdb1b7b58eef0904ce03a8701e82f`.
Canonical definition: UTF-8 compact JSON, recursively sorted object keys, array order retained, no ASCII escaping. Digests calculated read-only; not a test result.

Future immutable version locks must hold whole-array order/text/count/source digest and per-item digests. A changed source/order with unchanged contentVersion fails. Recomputing the hash alone cannot pass an existing version lock; previous lock history must remain. New version does not auto-approve changed religious content. Arabic Unicode must not be normalized/rewritten to make hashes agree.

### Environment/publication gate

Reuse current expo-constants staging identities (`com.barakah.spiritualtracker.cloudqa`, `com.barakah.spiritualtracker.staging`) and verified CI preparation; do not import reader logic into pure practice rules. Unrecognized identity fails closed. A small environment adapter can share the same identity contract without changing production config.

Production requires existing Journey eligibility AND approved timing AND approved collection/scope/items. Staging additionally permits explicitly labelled draft preview. User preference/package identity never upgrades review. If a subset is approved, never silently call the filtered subset a full collection. All-draft means no new production card: expected release gate.

R2 wording conflict: unapproved source titles may literally contain 'Sahih', while R1 forbids rewriting them. Keep unapproved metadata out of new production rendering and request a source-title exception decision. Do not change existing catalogue text or invent a grade.

## 4. Records and persistence

### Namespace alternatives and recommendation

Recommend additive root `practice: { version:1, preferences:..., windows:... }`. Keep journey.version=1 and all B02 preferences/dismissals intact. Alternatives: journey.practice couples future formats to B02 parsing; flat completion arrays become whole-array CAS because practice is not a protocol-known entity collection; new tables are prohibited.

Existing root spreading/shared conversion support a new namespace. Add optional typing in types/tracker.ts and independent fail-closed helpers later. Unsupported practice version: preserve raw payload, disable feature, neutral update message, no automatic backfill/write. Test downgrade behavior with actual converters; do not guarantee uninspected pre-B01 clients preserve unknown state.

### Logical confirmation schema

Required record key `${localDate}|${windowId}`, where localDate is START date. Minimal payload:

- localDate, origin IANA timeZone, windowId, windowDefinitionVersion, startAt/endAt, timingBasis (provider / flagged Maghrib proxy / app-clock), selected endpoint if any.
- contentVersion, manifest digest, scope (whole collection or explicit stable item IDs), variantChoices.
- confirmedAt: device ISO timestamp of explicit user tap; not a server-attested worship time.
- Optional link: intention ID, intentionLogDate (start date), exact previous value distinguishing absent/empty, whether this action changed it, provenance status.
- Optional countsReached snapshot: relevant stable item keys -> booleans at confirmation; detail/review only, no percentage. It never controls confirmation.
- No device fingerprint, arbitrary worship diary, inferred Salah event or background observations.

An overnight confirmation can have confirmedAt on the next date while localDate remains its start date. Use 'Done for this window', not 'Done today', to avoid misleading date claims.

### Critical B01 concurrency limitation

`trackerProtocol.changes()` recursively diffs objects. `apply()` CAS-checks scalars. Two devices creating the SAME key with different confirmedAt or variantChoices can conflict. Deterministic key prevents duplicate locations, NOT scalar conflicts. RPC receipts deduplicate retries of the SAME mutation ID, not different independent user actions. This is source reasoning, not a new concurrency test result.

**Recommended compatible envelope, subject to Phase 3 approval:**

- `practice.windows[logicalKey].claims[claimId] = immutable confirmation payload`.
- `practice.windows[logicalKey].revocations[claimId] = {undoneAt}`.
- logicalKey stays deterministic; claimId is stable action UUID persisted before enqueue, reused for retries, no device identity.
- Independent object keys can converge via existing B01 operations; one selector derives ONE logical window confirmation. Compatible claims can summarize earliest confirmedAt while retaining both originals. Different zone/content/scope/variants/link/timing snapshots require explicit review; never silently combine incompatible claims.
- Exact one physical payload/timestamp cannot be promised under unchanged B01. If that is mandatory, stop before implementation and request expanded design approval. No new sync engine, protocol special case or last-write-wins workaround.
- Same-device double tap: synchronous in-flight action guard, reuse pending claim, commitState waits for local persistence. Distinguish local save from server acknowledgment. Preserve conflicts/outbox.
- Undo revokes the explicit action, not arbitrary remote claims. Another compatible confirmation can keep the logical window confirmed; explain/review rather than silently deleting another action. All-claim undo requires separate design approval.

### Resumption, retention, account lifecycle

Start/Continue creates minimal explicit session state under the same window, with opaque session ID/cursor stable itemKey only when needed. Opening creates no confirmation; no timer/render writes. Legacy counts alone do not prove this practice session began. Source counts remain in adhkarCounts, not copied into a second counter system. Concurrent cursor conflicts cannot erase confirmations.

No automatic pruning of confirmations, unresolved claims, undo tombstones or pending work. Default retain minimal per-window aggregates; any retention policy needs user approval and replay-safety proof across offline clients. No per-tap event stream beyond existing aggregated counts. Existing dismissal expiry remains separate.

No new SQLite/Supabase tables/migration/RLS/auth client/queue. Use existing tracker_state snapshot/journal and owner JSON/RPC. Account switching must retain A pending state but never hydrate it for B.

Repository SQL cascades remote tracker/receipts on actual Auth-user deletion. Local SQLite/drafts do NOT automatically disappear from that server cascade; no complete account-deletion purge flow was found. Do not claim deletion-with-account is solved. A future explicit deletion workflow must cover local owner rows/drafts/pending state separately, without changing logout's preservation behavior.

## 5. Optional intention linking

Practice per-window linked habit ID setting, default none; use existing stable IDs, no new habit and no name matching. Missing/deleted intention becomes unlinked with neutral message. Do NOT use old B02 linkedHabitIds as the source of new-card suppression.

On explicit Mark as done, if linked, offer Done only or Done and update intention, with 'Also mark {intention} done?'. ONE synchronous commitState change writes both confirmation claim and accepted logs[startDate][habitId]='done'; one journal mutation/RPC snapshot, not two sequential saves. Owner, support, eligibility, content and time context checked at action. Repeated taps disabled while local save pending. Failures retain input/pending state.

**Metric consequence:** a linked log write feeds existing Home streak, Rewards milestones and Profile analytics percentages. New practice records alone do not. Proposed disclosure before accepting link:

'Also marking this intention affects your existing consecutive-day tracking, milestones and completion charts.'

This explicitly describes the existing effect without prohibited copy words. No implication of faith or religious worth.

### Undo restrictions

- Preserve exact previous intention value, including absence vs empty string. If already done, this action did not set it and must never undo it.
- A log is only a string; checking it still equals done does NOT prove no later manual/device action wrote the same value. B01 protects different-value conflicts, not semantic ownership of repeated identical values.
- Safe initial proposal: undo/revoke practice claim; restore linked intention only with demonstrable ownership of that exact transition. On ambiguous provenance, KEEP the intention and offer Keep intention / Review intention. Never auto-clear it.
- Stronger automatic restore requires provenance instrumentation of EVERY relevant intention writer (including Home/manual checks) plus two-device tests. This is not solved by a new helper alone and needs explicit scoped approval; B01 internals remain protected.
- Two windows linking one habit: either prohibit initially or preserve intention on any ambiguity. User decision required. One record must never undo another's accepted action.
- Intention checkbox does NOT hide/complete the new card. Only matching window confirmation changes it to Done. Never infer completion from old engine suppression.
- Done always available means no count threshold, while valid owner/content/window guards still apply. A just-expired session preserves counts/read position. Whether explicit confirmation after endpoint is allowed when begun earlier remains a user/review question; baseline proposal is no new expired-context confirmation, never automatic completion.

## 6. Engine/Home integration and fold analysis

Proposed sibling `src/features/practice/`: types.ts, manifest.ts/data lock, windowDefinitions.ts, windows.ts, records.ts, preferences.ts, selectors.ts, usePracticeCard.ts, PracticeCard.tsx, practiceCopy.ts, practiceNavigation.ts and a small environment adapter. No source files created in Phase 0.

Flow: existing resolveJourneyFlag -> supported practice namespace -> environment/content/timing gate -> window instances -> session/explicit claims -> one card + Also available row. Reuse AppProvider/commitState/counts/time converters. No LLM, dependency, new request, background scheduler or B02 rule changes. Foreground cadence stops off-screen/backgrounded; flag off does no practice collection/work. Existing Home prayer calls/day timer remain baseline.

Insert after HomePrayerSection's TWO panels, before Intentions. Preserve header/mosque/prayer UI, existing intent checkboxes, Quran continuation/reader, Hadith/reflection, five tabs and all theme/artwork tokens.

When the visible Practice card owns morning/evening, filter the OLD Home adhkar suggestion at the presenter boundary so the dhikr panel returns to existing personal-counter fallback. Do not delete its saved data, hide counters, alter rules.ts, or suppress anything when flag off. Keep unrelated Quran/prayer/reflection behavior. No new card when no environment-approved content/timing exists; do not silently claim production feature active.

### Rule version incompatibility

B02 Recommendation.ruleVersion is literal 1; its IDs/dismissal helper require journey-v1. Do NOT bump these or journey.version in place. Proposed sibling practiceRuleVersion=1 and separate windowDefinitionVersion establish an independent versioned rule family. If a literal B02 ruleVersion bump remains mandatory, stop for expanded scope and ID/dismissal compatibility approval. This conflict is explicitly unresolved, not silently implemented.

### Collection navigation

Use existing /learn, section=dhikr, mode=morning/evening, entry marker; add only an optional validated opaque practice-window reference in later phase. No owner UUID/user content in URLs. LearnScreen/DhikrSection validate owner/state/manifest and start-date context; route params are untrusted. Home and end-of-collection Done call the SAME command.

Current AdhkarCard/collection includes inferred completed tally, percentage bars, localDate counters and virtue text. New practice-entry context needs optional context/wrapper props to suppress inferred-completion/percentage presentation, keep virtue hidden by default, respect selected alternatives/start date and expose explicit Done. Direct Learn and flag-off behavior stay unchanged. Simply linking the current unmodified collection is insufficient for R3/R4/R5.

Optional Quran resume appears in Yours only, default off, routes through existing Resume; it is not Quran/adhkar confirmation. Existing full-width Quran card remains unchanged.

### Fold budget — estimates, NOT screenshot/device measurements

Source inputs: horizontal content padding 14; header top row ~56 + greeting21 + name34 + blessing~22 + bottom12; prayer min112 plus border/margin; timetable~64 plus margin. Tab row min53 + top5 + bottom safe area. Wrapping varies.

Declared viewport assumptions: 360x640dp / 412x915dp; top safe24, bottom safe24, panel ~82 -> scroll height ~534 / 809dp. No keyboard/overlay. New card height is flexible, never fixed/cropped.

| fontScale | Before-card content estimate | Card estimate | 360x640 | 412x915 |
|---|---:|---:|---|---|
| 1.0 | ~350dp | ~220dp | ~184dp visible; lower action may need scroll | Whole card plausibly visible |
| 1.3 | ~405dp | ~270dp | ~129dp visible; partial | Whole card plausibly visible |
| 2.0 | ~540dp or more | ~390dp or more | Likely below initial fold | ~269dp visible; partial |

No guarantee of full above-fold card at small-screen/200% without another approved layout decision. Do NOT shrink touch targets/fonts, clip Arabic, move/freeze other content or cap text scaling to claim parity. Natural vertical scrolling and accessible focus are required. Future mounted/onLayout/rendered checks must replace estimates. At narrow width/large scale, actions stack; no horizontal scrolling for primary copy. This phase makes no device/pixel-parity claim.

## 7. UI state, copy, dismissal and accessibility specification

| State | Presentation | Permitted persistence |
|---|---|---|
| Not started | Title, Why now, Start and Mark as done | Session only from explicit Start; confirmation only from Done |
| In progress | Continue and Mark as done | Explicit interaction/count/cursor only |
| Counts reached | Counts reached - mark as done? | NO automatic completion |
| Done today | Render Done for this window (accurate overnight too), Undo | Explicit claim, local-save status separate from server acknowledgment |
| Window passed | Active card hidden | Nothing negative recorded; history retained |
| Dismissed | Hide this window, another may become primary | Existing dismissal write only |
| Unsupported/conflicting data | Neutral update/review text | Preserve raw data/queue; no coercion |
| Draft | Visible Draft - not yet reviewed; staging only | Does not approve content |

Counts reached only when every relevant selected source target/alternative is known; unknown mapping means no such computed status. Count threshold never disables Done. Short selections say Your selected practices, never claim full collection. Opening, counts and confirmation remain separate events; no observer converts one into another.

### Complete proposed static copy list

Future single file `src/features/practice/practiceCopy.ts`. All new rendered strings, labels, error messages, dialogs, settings text and accessibility announcements must come from it. No ad-hoc strings in components. Arabic/translation/reference content remains verbatim in source/manifest, not authored in this file. Everything below is DRAFT product copy for review, not religious instruction.

| Key | Copy |
|---|---|
| titleMorning | Morning adhkar |
| titleEvening | Evening adhkar |
| titleSleep | Before sleep |
| draft | Draft - not yet reviewed |
| fromCollection | From the collection |
| yours | Yours |
| selectedScope | Your selected practices |
| collectionScope | This collection |
| why | Why now? |
| whyCore | This window follows your selected timing reference. |
| whyExtended | Your selected extended window is open. |
| whyBedtime | This is your chosen time before sleep. |
| approximate | Approximate times |
| whyApproximate | Prayer timing details are unavailable. Your app time window is shown instead. |
| proxy | Using Maghrib as an approximate sunset reference. |
| notStarted | Not started |
| inProgress | In progress |
| countsReached | Counts reached - mark as done? |
| done | Done for this window |
| start | Start |
| continue | Continue |
| markDone | Mark as done |
| undo | Undo |
| alsoAvailable | Also available |
| notToday | Not today |
| keep | Keep |
| viewSource | Source details |
| chooseOption | Choose an option |
| fullScopeConfirmation | Mark this collection as done? |
| selectedScopeConfirmation | Mark your selected practices as done? |
| confirmationHelp | Counts and reading position do not confirm this action. You decide when to mark it done. |
| linkQuestion | Also mark {intention} done? |
| doneOnly | Done only |
| doneAndLink | Done and update intention |
| linkDisclosure | Also marking this intention affects your existing consecutive-day tracking, milestones and completion charts. |
| localSaved | Saved on this device |
| waiting | Waiting to sync |
| saveError | Could not save. Keep this screen open and try again. |
| reviewNeeded | Saved changes need review. Nothing has been cleared. |
| unsupported | Update the app to use these saved settings. |
| noTiming | Timing details are unavailable. |
| noContent | This collection is not ready for this view. |
| windowEnded | This window has ended. Your reading and counts are kept. |
| undoLinkUncertain | Your practice confirmation was removed. The intention was kept because another action may have changed it. |
| keepIntention | Keep intention |
| reviewIntention | Review intention |
| linkUnavailable | This intention is no longer available. |
| bedtimeUnset | Choose a time before sleep to use this window. |
| enabledSetting | Show this practice window |
| timingSetting | Timing reference |
| coreOnly | Core window only |
| coreExtended | Core and extended windows |
| linkSetting | Linked intention |
| noLink | No linked intention |
| quranSetting | Show Quran resume in this card |
| resumeQuran | Resume Quran |
| bedtimeSetting | Your time before sleep |
| sourcePending | Source details need review. |
| targetLabel | Record one recitation of {item}; recorded count {count}. |
| confirmationLabel | Confirm {practice} for this window |
| confirmedAnnouncement | Your confirmation is saved on this device. |
| undoneAnnouncement | Your confirmation was removed. |

Further copy requires same central review. Do not invent virtues, grades, timing explanations or translations. Supplied source copy must be tested for non-modification, not rewritten to satisfy a UI banned-word scanner.

### Dismissal compatibility

Reuse dismissJourney/persistence with a documented compatibility ID encoding `journey-v1|practice|...` containing encoded start/end/zone/window-definition identity. Keep sibling practiceRuleVersion separate. Bare practice-v1 IDs would be rejected by today's helper; do not loosen its parser silently. Test max length, collisions, exact scope and expiry.

One dismissal spans core/extended of the same instance. Helper caps at 26h; unsupported longer instance must fail safe/report rather than secretly extend the API or revive dismissed content repeatedly. Not today is window-specific; it never writes a completion/intention/count. Overnight copy means this window, not every practice on the current calendar date.

### Accessibility and settings

Use HomeText/HomePanel/homeTheme assets; 200% scaling, no card maxFontSizeMultiplier cap, no ellipsizing substantive content or fixed heights. Stack actions as needed. Targets minimum 44x44dp, prefer48. Text state + styling, never color alone. Title role header; action buttons/variant selections labelled; local save/error announcements once, not on every clock tick. No new percentages/points/badges/streaks/scores.

Arabic uses existing Noto Naskh and shaping contracts, writingDirection rtl, right alignment and language ar. Do not split Tajweed color boundaries or touch the Quran module. Preserve reduced motion and safe areas. Focus remains understandable after Start/navigation/return/Undo. Device TalkBack and rendered scaling tests remain future work.

Later additions to profile/JourneyPreferences.tsx: per-window toggle, core-only vs approved core+extended, linked intention selector, Quran-resume-in-card default OFF. Bedtime time only Phase5, off until set. Keep old B02 category/link state separate from practice state. No developer approval controls in production. No notification or quiet-hours settings yet.

## 8. Test plan — NOT EXECUTED

Mounted tests use tests/mounted.tsx; never call hook components as functions. Persistence tests use real trackerProtocol/TrackerSession with synthetic fixtures, not a simplified sync implementation. No hosted/private fixtures or queue clearing.

| Area / proposed tests | Required acceptance assertions |
|---|---|
| practiceManifest.test.ts | 34 unique immutable IDs, 26/24 memberships, exact legacy aliases, unchanged source Arabic/count/order, version/hash locks, unknown versions, unresolved alternatives remain draft |
| practiceEligibility.test.ts | Production cannot render draft item/collection/timing with master ON; unrecognized environment closed; staging draft label mandatory; package/preference never approves content |
| practiceWindows.test.ts | Exact Fajr/Sunrise/Dhuhr/Asr/Sunset/Isha boundaries; core->extended one instance; both undecided options remain config choices; approved formula only; yesterday inputs and next Fajr; midnight retains start date |
| Time robustness | DST gaps/folds; high latitude/malformed/stale/missing data; Sunset proxy explicitly flagged; approximate fallback; travel/date+zone collisions; no extra requests or invented anchors |
| practiceRecords.test.ts | Opening/count threshold/clock/intention checkbox NEVER confirm; Done available without all counts; double tap one pending action; original source/version/scope/date retained; unknown version fail closed |
| practicePersistence.test.ts | Two actual TrackerSession fixtures; same-ID retry/lost response; independent claim keys converge under one logical window; conflicting metadata preserved for review; no hidden overwrite/queue erasure; downgrade conversion |
| practiceLinking.test.ts | One update/mutation for explicit accepted claim+log; Done only no log; already-done log not owned; absent vs empty; deleted habit; two windows same habit; account switch; local write failure |
| Undo | Revocation retains remote claim; no count reset; ambiguous/manual/pre-existing log not cleared; CAS conflicts recoverable; stronger provenance only after approval |
| practiceHome.test.tsx | Flag-off tree/order/actions in both themes baseline; no practice work; old dhikr recommendation retained when off; active one card/one quiet row; no duplicate adhkar CTA; personal counter not lost; expiry writes nothing |
| practiceNavigation.test.tsx | Existing dhikr mode/destination, untrusted context rejected, origin date retained overnight, Home/end button same command; Quran untouched |
| practiceCopy.test.ts | Case-insensitive banned terms: missed, late, overdue, incomplete, streak, score, points, reward, level, badge, verified, authentic, sahih. Specify token/substring semantics; do not weaken list to get green tests. Source-title conflict reviewed separately; literal source not rewritten |
| UI/accessibility | Roles/labels/selected states, no count percentage/inferred tally in practice context, no virtue on card; 360x640 and412x915 at1.0/1.3/2.0, both themes, RTL Arabic, 44dp targets, reduced motion, wrapping and no horizontal overflow |
| Existing regressions | Journey engine/home/hook/preferences/persistence/flags/settings/navigation; B01 sync/preservation; Home prayer clock; TypeScript + full native Jest after implementation |

No test plan entry is a passing result. Later pixel/device/a11y tests require real rendered checks; mounted/source checks alone do not establish them.

## 9. Risks, user questions and scholarly review

### Required user decisions before relevant implementation

1. Supply manifest approval outcomes, missing citations and variant mapping. Which entries form full reviewed collections vs a selected subset? No engineer-created approval.
2. Evening endpoint remains undecided by explicit user answer. Review Isha vs first-third, night anchors and exact interpretation. No default selected silently.
3. Approve claims/revocations envelope or reconcile one physical record with B01 CAS before Phase3. Different timestamps are not magically idempotent.
4. Accept conservative intention undo when ownership is ambiguous, or explicitly authorize provenance instrumentation of every log writer. Can two windows link the same habit?
5. Approve start-date log assignment overnight and treatment of travel collisions. Cross-midnight does not become an extra obligation.
6. Can someone explicitly confirm after endpoint if they began inside it? Counts never settle the question.
7. Approve overlap UX/current-session precedence. It is not a religious priority ruling.
8. Resolve R2 wording vs exact source titles containing Sahih; do not rewrite source metadata or imply grading.
9. Approve independent practice rule version, or expand scope for a literal B02 version bump. No protected internals changed now.
10. Accept partial/off-screen card at small viewport/200% or approve a different insertion/layout. Accessibility is not sacrificed.
11. Does draft production hiding cover only the NEW feature or also the existing general library? Current plan preserves the latter.
12. Retention/account deletion: no automatic pruning and no claim that server cascade deletes local state. Separate deletion policy needed.

### Scholarly-review checklist — engineer MUST NOT decide

- Window boundaries/defaults; extended evening endpoint and night anchors; Maghrib proxy; approximate fallback acceptability; high-latitude conventions.
- Collection membership, variants/choice cardinality, counts and specific contextual conditions.
- Hadith grades, source editions, translation approvals, missing source wording or English hadith.
- Meaning of Done/full-vs-selected wording; no claim of acceptance by Allah or religious worth.
- Whether source virtue text ever appears in this feature (default hidden on card and practice-entry context).
- Any religious interpretation of overlaps. Only display ordering can be proposed by engineering.

Record supplied review provenance accurately. Approving an implementation phase does not approve its religious content, timing or every manifest item.

## Reference phases 1–8 — NOT authorization

| Phase | Proposed touched files | Dependencies, risks and gate |
|---|---|---|
| 1 Identity/manifest | New practice/types.ts, manifest.ts/static data lock, practiceManifest/Eligibility tests; no source JSON/count-key changes | Missing source/variant reviews; exact34-key/26+24 mapping; draft production rejection |
| 2 Windows | New practice/windowDefinitions.ts, windows.ts, pure timing adapter, practiceWindows tests; existing helpers read-only | Both endpoints pending; yesterday/offline/DST gaps; no new service/network/cache |
| 3 Records/linking | New practice/records.ts, preferences.ts, command helper; optional namespace in types/tracker.ts; persistence/link tests | Claims/undo/date policy approval; no B01/SQL changes; real protocol two-client tests; one accepted atomic link write |
| 4 Card/settings/integration | New PracticeCard.tsx, practiceCopy.ts, selectors.ts, usePracticeCard.ts, practiceNavigation.ts, env adapter; scoped home/HomeScreen.tsx, profile/JourneyPreferences.tsx, learn/LearnScreen.tsx, learn/DhikrSection.tsx; mounted tests | Existing flag, reviewed content/timing, context-specific no inferred completion/percentages, no duplicate surface, flag-off baseline; no reader/Rewards changes |
| 5 Bedtime | Approved chapter-000028 manifest; bedtime settings/windows; scoped existing DuaSection/library integration only if approved; tests | Off until user time; citation/variant review; next/yesterday anchors; no uncited production bedtime |
| 6 After-Salah chip | Approved chapter-000025 manifest, explicit context action, Learn navigation adapter, tests | Separate UI approval; never infer prayer from time/inactivity; alternatives retained; one-card constraint |
| 7 History | New minimal history/detail view and route/settings entry only after approval; record/claim reader | No new streak/score/percentage, preserve date/zone/contentVersion; no blanket pruning |
| 8 Notifications | Separate audit/design first, exact files/dependencies identified only then | No current scheduler; permissions, quiet hours, opt-in, background restrictions, kill-switch behavior and religious timing need separate approval |

Each phase waits for literal 'approve phase N'. This document authorizes no feature source, production activity, migrations, APK build/install or unrelated repair.

## Phase 0 execution summary

Verified: source contracts/layout, catalogues and digest/membership, existing tests by reading, five public provider responses.
Unverified: future record/window behavior; new two-client merge/undo guarantees; all-location Sunset; scholarly approval; rendered fold/200%/TalkBack; current hosted DB and installed-device state.

Only this design document and the requested new branch were created. No application code modified or run; no automated tests, TypeScript checks, builds, device validation, installs, migrations, deployments or production access. Read-only digest/provider tooling was used solely to substantiate the design. No secrets were read or printed. STOP after Phase0; wait for approval.
