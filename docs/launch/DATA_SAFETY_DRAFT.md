# Google Play Data safety — DRAFT

Not a Play Console submission. Validate the actual release, suppliers and policy definitions first.

| Data item | Likely category | Purpose | Shared? | Needs owner verification |
|---|---|---|---|---|
| Email | Personal info / Email address | Account management | Supabase processor; Play service-provider exception must be assessed | Yes: processing agreement, retention |
| Account UUID | Personal info / User IDs | Account ownership and synchronization | Supabase processor | Yes |
| Display name | Personal info / Name | Personalization | Supabase processor | Yes; optional field |
| City/country | Location / Approximate location | Prayer-time functionality | Sent to AlAdhan; profile to Supabase | Yes: provider terms and sharing classification |
| Quran progress/bookmarks, dhikr history, intentions, Practice confirmations | Personal info / Political or religious beliefs; potentially App activity | Functionality and synchronization | Supabase processor | Category confirmed in published Google guidance; recorded practices likely fit this category (inference). Owner must verify the release declarations and sharing purposes. |
| Personal notes/custom names | App activity / Other user-generated content; potentially sensitive personal info | Journal/tracker functionality | Saved notes to Supabase; unsaved drafts local | Yes: category overlap and retention |
| Journey settings/dismissals | App activity / App interactions, sensitive preference context | Personalization | Supabase processor | Yes |
| IP/request metadata | Depends on provider handling and identifiability | Service delivery/security | Content, prayer, hosting providers receive requests | Yes: logs, purposes and retention unknown |
| Password/authentication credentials | Inspect current form guidance | Account management | Submitted to Supabase Auth | Yes: do not invent a password category or imply plaintext storage |
| Export JSON | User-selected content above | User-initiated portability | System destination chosen by user | Yes: evaluate user-initiated sharing exception; warn that copy leaves control |
| Local deletion marker and protected proof | Local security state, not analytics | Deletion recovery | Proof sent to deletion function only | Yes: credential lifecycle; no worship content |

## Proposed answers, pending release verification
- Data collected: YES (account, synchronized records and provider requests).
- Advertising: no integration found; verify final dependencies.
- Analytics: no dedicated integration found; provider logging remains unknown.
- Precise GPS: not observed; do not confuse this with city-level location collection.
- Encrypted in transit: HTTPS observed, release-wide verification PENDING.
- End-to-end encryption: NOT established; do not claim it.
- Account creation: email/password supported.
- In-app deletion: implemented in review source; NOT deployed or device-accepted.
- External deletion: draft page prepared; NOT published. Play deletion URL: [DELETION_PAGE_URL].
- Associated active data deletion: proposed immediate server removal after successful request. Offline local copies need reconnection/user action; backup expiry [BACKUP_RETENTION].
- Independent security review: not established.

Before submission: fill operator/contact, public URLs, audience, processor agreements, exact data purposes, optional/required distinctions, retention, transfer locations and full SDK inventory. Never mark untested deployment behavior complete.

## Updated owner facts and public policy checks — 27 November 2026

Operator: Mohammed Wajahath Ali. Support: wajahathalinajmi@gmail.com. Intended audience: practising Muslims aged 18+. These are owner-supplied facts, not verified legal/corporate registration or universal age-consent conclusions.

Google's current public table explicitly lists Personal info → Political or religious beliefs: [Data safety guidance](https://support.google.com/googleplay/android-developer/answer/10787469?hl=en). Mapping the app's recorded Islamic practices to it is an inference from the app's data flows; final category/purpose/sharing declarations remain the owner's responsibility. Include all relevant currently distributed versions.

The intended audience is adults (18+). Review this audience declaration against [Google target-audience guidance](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en); this draft does not certify Families-policy or legal compliance.

Updated clients retain an access-only account-status proof in SecureStore per known owner. It contains no tracker data and is not a refresh token, but it is a credential and must be protected. It is submitted only to the account-status/deletion endpoint to establish account-gone status. No status failure alone erases local records. The web page retains a pending credential in tab-scoped sessionStorage for retry after reload. Purposes: account management and security, not advertising or analytics. Update deletion/recovery retention descriptions accordingly.

Intentional logout removes the added status proof, preserving tracker/draft records. Missing-proof/signed-out devices need reauthentication or support; do not claim unconditional automatic wipe.
