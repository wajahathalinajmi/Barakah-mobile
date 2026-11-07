# Staging Quran curl integration

User-approved preset: radius0.301, angle2.005radians, touchY0.5. Adds a staging-only entry in Quran -> Mushaf -> Open page-curl reader. Route requires an authenticated account and exact package cloudqa/staging. Production package returns no entry. Main reader otherwise retained; no Home/B01/B02/database changes.

Uses actual source page metadata and existing joined Arabic/Tajweed renderer, current/next/previous view snapshots. Rightward-next/leftward-previous, spring cancellation, boundaries, reduced-motion fallback, conventional page controls. Background/viewport/script/theme changes invalidate snapshots; temp files released after cancellation, including late captures. Long source pages scroll naturally; return to top to curl so snapshots cannot display an earlier scroll offset. Uses source ayah grouping, NOT exact printed QCF line layout. No new Quran dataset imported.

Shared tracker progress is updated after current page is confirmed or accepted turn; cancelled gestures never navigate. Account identity keys the screen so previous-owner content cannot survive handoff. Existing synchronization service is reused unchanged. Neighbor loading can fail without losing current text; buttons allow retry navigation. Source network access still required; not a complete offline Quran library.

No pixel-perfect Google Books claim. The approved appearance was tested with fixtures; actual Quran curl, scrolling, source readiness, both themes/editions and lifecycle need live staging acceptance after installation. Capture resolution follows device viewport/density (preserves aspect), not a distorted fixed1080x2400 image.

Cloud build retains separate package com.barakah.spiritualtracker.cloudqa but labels it Barakah STAGING and increments versionCode per cloud run. No production package replacement; no automatic data reset/uninstall if signing mismatch. Complete current app source is built, not standalone spike. Installation only after build and APK integrity/package checks.
