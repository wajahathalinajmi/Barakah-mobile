# Home behavior to preserve

Approved on 24 October 2026:

- Match the production website's mobile Home appearance in light and dark themes while preserving native date-based behavior.
- Hadith and reflection rotate by local calendar date. Historical dates show their own deterministic content. Opening the app after midnight refreshes Today; someone browsing a historical date stays there.
- Habit logs, prayer calculations, Tasbeeh tiles and remembered counts follow the selected date.
- Adding a Tasbeeh creates a dated history record immediately, even at zero. It appears only on that day, survives reload/sync, and is available again when that date is selected.
- All previously used dhikr names remain in a reusable dropdown. Reusing a name on another day creates an independent daily count.
- Removing a counter hides that day's tile; it keeps the daily history and reusable name. Adding it again on the same day restores its saved count.
- The existing `tasbeeh` catalog remains compatible with older payloads. Dated `tasbeehHistory` records are the source of active native counters; legacy undated zero-count catalog entries are suggestions rather than counters that reappear every day.
- Old history records are retained and visible on their recorded dates. No destructive migration, retention limit or database schema change is introduced.
- Native navigation keeps Learn in the bottom bar and Habits accessible from Home, as previously requested.

Implementation: `src/features/home/HomeScreen.tsx`, `HomeComponents.tsx`, `DailyTasbeeh.tsx`, `tasbeehData.ts`, and `useHomeDay.ts`. Existing SQLite and Supabase tracker synchronization persist the data. The production website has not been changed to adopt the new native Tasbeeh presentation.

Daily content uses the existing sourced Hadith list and reflection rotation. It does not promise a never-repeating quotation library.
