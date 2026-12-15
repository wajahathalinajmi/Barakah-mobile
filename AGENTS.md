# Barakah repository instructions

Use [DESIGN.md](docs/design/DESIGN.md) and its original HTML references for design work. Preserve the reference's visual composition and apply the approved exceptions only to the named surfaces. Record owner acceptance before calling an implemented design approved.

- Protect Quran text, native Arabic shaping and Tajweed, source attribution, page and verse identity, bookmarks, prayer calculations, auth, and owner-scoped storage and sync.
- Preserve existing routes and behavior during cleanup. Retain tests that cover current app behavior. Keep dependencies locked unless the task requires a change.
- Follow [README.md](README.md) for setup and validation. Use Fast Refresh for routine UI work, Wi-Fi debugging for phone checks and GitHub Actions for distributable review APKs.
- Treat code tests, build results, emulator evidence and physical-device behavior as distinct evidence. Report what you actually verified. Keep credentials and account data out of fixtures, logs and captures.
- The canonical Sanctuary palette, paper treatment, and type styles live in `src/theme/sanctuaryTokens.ts` and follow the Token reference in `docs/design/DESIGN.md`. Do not change a token without an owner decision recorded in that section.
- Tests for screens that still ship (current Home, Learn, tab bar) retire in the same change that replaces the screen. Replace them with tests for the new screen.
- Do not add plan, phase, gate, ledger or acceptance documents. Put status and evidence in the pull request. Branches are short-lived and deleted after merge.
