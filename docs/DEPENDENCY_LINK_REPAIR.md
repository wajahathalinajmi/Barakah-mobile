# Dependency link repair

Confirmed Expo and @types/jest junctions in node_modules pointed to missing targets in shared C:/p. Both mobile and the curl spike had used that virtualStoreDir. Shared mutable virtual stores are unsafe across independently installed projects. Barakah now uses its own short virtualStoreDir C:/bm-p; the spike remains untouched. Package versions/lockfile intentionally unchanged. Short path preserves Windows native build constraints.

A forced in-place install incorrectly reported already current. Preserved the old broken node_modules as node_modules-broken-links-20261105, then ran a fresh pnpm install --frozen-lockfile --ignore-scripts. No user storage, queues, source, credentials, Home or B01/B02 changes. Build/install not performed. Repair validation follows in dependency-repair-tests.txt.

Validation: Expo config and Jest types now resolve from C:/bm-p. Fresh TypeScript check passed. Full Jest suite started; result remains pending (no success claimed). Broken-link backup moved to sibling cleanup archive to keep it outside TypeScript source globs.
