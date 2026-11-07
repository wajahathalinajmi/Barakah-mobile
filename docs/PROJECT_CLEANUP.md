# Project cleanup — 5 November 2026

Archived dist/ and .expo-check/ to sibling C:/Users/wasif/Downloads/Barakah-mobile-cleanup-archive-20261105. These were unreferenced generated exports, historical device evidence and generated export outputs; no records deleted. Approximately107MB moved, not disk space reclaimed. Restore by moving each named folder back if required; do not overwrite a newly created folder.

Kept Gradle cache (~5GB), linked .p dependency store (~3.4GB), native host, CMake caches, active node_modules, signing/configuration, all application source, tests, data and documentation. .p is a link: never recursively clean it as though it were disposable project content. Existing staged/untracked changes preserved. No runtime optimization or application behavior change claimed.

Structure: app/ routes; src/features/ product screens/domain; src/services/ storage/content/network; src/state/ account state; src/theme/ shared design; modules/ custom Android Quran renderer; plugins/ reproducible native build changes; assets/ licensed fonts/content/artwork; tests/ regressions; docs/ decisions and validation. Keep temporary exports outside those source directories. Standalone Curl Spike is a separate project and was not changed.

No dependency removals: packages that appear unused can participate in Expo autolinking or peer requirements. Further source restructuring should be reviewed separately rather than mixed with housekeeping. No APK build/install or deployment performed.

The dependency backup was restored after an unsuccessful typecheck. Expo/Jest junction targets remain unresolved; repair is being attempted with the unchanged lockfile. No successful validation claimed.


Final validation: pnpm install --frozen-lockfile --ignore-scripts completed (already up to date), but TypeScript still cannot resolve expo/tsconfig.base and @types/jest through the local dependency junctions. This remains unresolved; no passing typecheck or runtime optimization is claimed. Next action is a targeted dependency-store repair, not source deletion. The only retained housekeeping changes are archived exports/evidence and this report.

Follow-up repair: dependency links rebuilt in isolated C:/bm-p; Expo/Jest resolution and TypeScript now pass. See DEPENDENCY_LINK_REPAIR.md. Full regressions pending.
