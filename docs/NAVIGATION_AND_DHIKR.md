# Navigation and remembered dhikr

Approved changes, 24 October 2026:

- Learn & Remember is accessible through the bottom panel; its duplicate Home tile is removed.
- Saved dhikr names can be deleted with confirmation. This removes the reusable suggestion, not previous daily counts. An exclusion list prevents preserved history from recreating the deleted suggestion. Explicitly entering the name again on another day makes it reusable again.
- Daily history records can be deleted with confirmation from Home or Learn → Dhikr. This removes that date's record and active tile, without affecting other dates. Existing counter-tile Remove still hides a tile while preserving its history; Delete record is the explicit permanent record action.
- Learn → Dhikr remembered history defaults to Today and has previous/next date controls. It displays only the selected day's records; the full morning/evening routine below still tracks today's recitations.
- Each bottom-panel button occupies an equal flexible slot, with its highlight inside the slot and safe-area padding around the panel. Home and Profile no longer paint a highlight against the screen edge.
- Tapping the active tab scrolls its existing view to the top. Switching to a different tab retains its scroll position. Neither action resets a selected surah, reader mode, date, or recorded progress.
- Long pages show a small Back to top action after scrolling 480 logical pixels. Native reduced-motion preference disables animated scrolling. This is shared by Home, Rewards, Profile/Analytics, Learn's nested pages, generic scrolling screens and the Quran/Tafsir readers.
- Profile's former tab-press handler that closed Analytics has been removed, so a tab reselect keeps the current nested screen open and scrolls it up.

Persistence uses the existing account-scoped tracker JSON and SQLite/Supabase synchronization. `tasbeehNameExclusions` is optional for older payloads and normalized to an array. No SQL schema change or destructive migration is needed.

Main files: `src/components/ScrollTools.tsx`, `WebsiteUI.tsx`, `ui.tsx`; `app/(tabs)/_layout.tsx`, `quran.tsx`; `src/features/home/{HomeScreen,DailyTasbeeh,tasbeehData}`; `src/features/learn/{LearnScreen,DhikrSection,DhikrDayHistory}`; `src/features/quran/QuranTafsir.tsx`; `src/features/profile/ProfileScreen.tsx`; `src/types/tracker.ts`.
