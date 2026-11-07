# Text-only immersive reader controls

Staging-only route remains gated to staging/cloudqa packages. Reader chrome removed: no always-visible page heading, Close, edition or next/previous row. Status/navigation bars hidden during reader focus (Android edge swipe may reveal transient OS bars). No global screen-lock/navigation setting changed.

Long press450ms, movement tolerance12dp opens a bottom control panel. Scroll604 page entries horizontally; current/adjacent entries use actual available captures, other entries are page numbers only. Explicit Close reader exits, Return to reading dismisses controls. Previous/Next respect1/604 boundaries. Edition toggle retained in panel. Error/retry UI remains visible on load failure, rather than strand users.

Android hardware/system Back consumed only while this route is focused; focus cleanup removes listener and restores bars. Stack gesture dismissal disabled for this screen. Modal Back dismisses panel but does not exit reader. Programmatic Close remains available. Home/other tabs/auth/sync and production entry behavior unchanged. No data migration.

TypeScript PASS; mounted focus test1/1 PASS2.561s: verifies Back consumed, native immersion enabled, listener removed and native immersion disabled at unmount. Native fullscreen compile, long-press over text/blank areas, modal close, predictive Back, fullscreen resizing and scrollstrip need new cloud APK/live-device validation. No pixel-level verification claimed. Previous response/justification changes included; source still flowing text, not printed-line QCF data.
