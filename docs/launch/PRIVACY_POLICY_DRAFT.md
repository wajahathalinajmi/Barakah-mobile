# Barakah privacy policy — DRAFT, NOT FOR PUBLICATION

Operator: Mohammed Wajahath Ali. Privacy contact: wajahathalinajmi@gmail.com. Effective date: [EFFECTIVE_DATE].
All unresolved placeholders must be completed by the owner before publication.

## 1. Who operates Barakah
Barakah is operated by Mohammed Wajahath Ali, [OPERATOR_ADDRESS/JURISDICTION]. Contact wajahathalinajmi@gmail.com.

## 2. Account information
The app uses Supabase authentication. Email, account UUID and an optional display name are processed for account access and personalization. Passwords are submitted to the authentication service; Barakah must never log passwords or send them to support.

## 3. Sensitive practice records and notes
Saved data can include Quran reading positions/bookmarks, dhikr names and counts, date-specific activity, intentions/check-ins, Journey/Practice preferences and confirmations, saved duas, personal notes and note metadata. This can reveal religious beliefs and personal circumstances. It is used for app functionality and synchronization, not to assess religious worth. Do not enter information you do not want stored.

## 4. Location
Prayer times use user-entered city, country and calculation method, sent to AlAdhan. The inspected path does not request GPS coordinates. These location preferences may be saved in the synchronized profile. Providers receive request metadata such as IP address.

## 5. Content and external services
Quran/translation/audio requests use Al Quran Cloud and audio hosts returned by the source; tafsir uses the Quran.com content ecosystem. Source links open sites such as Quran.com and Sunnah.com. Website delivery also uses Google Fonts and jsDelivr. These providers receive network request metadata. [OWNER: confirm current provider list, logging, processing terms, hosting and CDN behavior for the release.]

## 6. Local and cloud storage
Owner-scoped tracker data is stored in local SQLite and synchronized to Supabase. Unsaved note drafts are stored locally in a separate SQLite database. Authentication is persisted using SecureStore on native devices. Web clients use browser storage. Ordinary sign-out preserves local records and pending changes. Export creates a temporary local JSON file for system sharing; the recipient controls the shared copy. Export itself makes no Barakah server request. Offline deletion recovery stores a content-free owner marker and a separate signed credential in SecureStore until cleanup completes. Updated native clients also retain the most recent access-only proof per previously authenticated owner in SecureStore, without refresh tokens or tracker content, to check whether the account was deleted elsewhere. Intentional sign-out removes the extra status proof while preserving local tracker/draft records. Unexpected session loss retains it for the account-gone check; signed-out devices without a proof can require reauthentication or support. Checks run at app startup, on return to the foreground, and after a sync authentication failure is confirmed; no background check runs. Only a matching, authenticated server confirmation permits cleanup. The web deletion page retains its pending credential in tab-scoped sessionStorage until confirmed cleanup or tab closure; it does not save passwords or a normal persistent Auth session.

## 7. Purposes and optional features
Account management, displaying requested content, prayer-time lookup, personalization and synchronization are the observed purposes. Export and deletion require an explicit action. No advertising or dedicated analytics SDK was identified in the inspected application paths. [OWNER: verify the final SDK inventory and provider logs.] Notifications are not implemented by this release work.

## 8. Recipients and international processing
Supabase, hosting/CDN operators and the content/prayer providers process requests. [OWNER: list processor legal entities, regions, agreements, transfer safeguards and which processing qualifies as sharing under applicable policies.] System sharing sends the export to the destination selected by the user.

## 9. Security
Observed network endpoints use HTTPS. Supabase ownership policies and the atomic synchronization protocol protect account-scoped records. Notes are NOT claimed to be end-to-end encrypted. SQLite storage is not claimed to be application-encrypted. SecureStore protects authentication material subject to OS security. No system guarantees absolute security or forensic erasure.

## 10. Retention and backups
Active account data is retained for [ACTIVE_RETENTION]. Backup retention: [BACKUP_RETENTION]. Operational logs: [LOG_RETENTION]. [OWNER: document legal retention, processor deletion, backup expiration, and preventing deleted accounts from reappearing after restore.] No retention duration has been verified by this source-only work.

## 11. Deletion and exports
Use Profile > Account and data > Delete my account, or [DELETION_PAGE_URL]. Export a JSON copy first if desired; it is optional. Successful deletion removes active tracker records, mutation receipts and the Auth account. Unsynced changes and local note drafts on the requesting device are lost after cleanup. Other devices clean up on their next successful account-gone check. Offline devices keep their local data until that check can run and confirm deletion; locked/offline/uninstalled devices cannot be remotely erased by this implementation. Updated remote clients that have retained an access proof can obtain an authenticated account-gone response and clean up after reconnection. Older clients, devices with no proof, or proofs whose signing key can no longer be verified may require support. Network or authentication failures alone do not erase local data. Exported files and screenshots are outside Barakah’s control. Deletion is immediate when the server operation succeeds; failures remain pending and must not be described as success. Backups follow [BACKUP_RETENTION].

## 12. Permissions and notifications
[OWNER: verify permissions in the final packaged application.] This work adds no reminders, advertising identifier or GPS permission. System sharing is user initiated. Any future notifications require separate opt-in, permission and privacy review.

## 13. Children and audience
Barakah is intended for practising Muslims aged 18 and above, as specified by the operator. This product audience choice does not establish legal consent requirements in every jurisdiction. [CHILDREN_POLICY: owner to confirm applicable local requirements, Play audience declarations, and any necessary safeguards before publication.] No age-compliance certification is claimed here.

## 14. Rights, requests and updates
Contact wajahathalinajmi@gmail.com for access/deletion questions and [APPLICABLE_RIGHTS_PROCESS]. Use password reset before the support route if possible. Support verifies account ownership; do not email a password. Changes will be dated and communicated through [POLICY_CHANGE_PROCESS].
