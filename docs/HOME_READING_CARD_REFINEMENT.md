# Home reading-card refinement — 2026-10-25

User requested simpler Hadith and daily-note actions.

- Hadith: replaced the circular arrow with underlined **Go to source**, opening the
  existing authenticated Hadith URL. The source citation and collection link remain.
- Last card: title is **A gentle note for today**. Removed the body leaf glyph and
  reflection arrow. Kept one leaf icon in the title and the existing **View all**
  text action for saved notes, without its chevron.
- Daily Hadith/note selection, date-specific data, prayer clock, accounts and B01
  synchronization are unchanged.

Files: native `src/features/home/HomeScreen.tsx`, `tests/approvedHome.test.tsx`;
website `home-view.js`, `home.css`, `tests/approved-home.test.cjs`.

Validation: TypeScript passed; **116 native tests / 21 suites**, **38 website tests**,
all passed. Eight browser theme/viewport cases passed, including larger text and
scroll-above-navigation. Dark 360px bottom capture inspected; evidence in
`docs/home-reading-actions-evidence/`. Link interaction uses a mounted native test.
An initial icon test queried composite props not exposed by the host-node renderer;
it was replaced with actual rendered-title/removed-arrow assertions. The website
regression checks exactly one title leaf and no body glyph/arrow.

No religious content changes, migrations, commits or deployment.

Installed-device follow-up: release build succeeded in **3m58s** and installed as
an update on the connected Galaxy Z Flip 6. The Home cards were inspected live:
underlined Go to source, new gentle-note title, one title leaf, no body icon or
reflection arrow. Recent process logs contained no matching fatal/JS/bundle errors.
The real-account screenshot is private, outside Git:
`C:/Users/wasif/.codex/visualizations/2026/10/13/01a135e6-9106-7871-ad40-289faf5c92ad/barakah-device-validation/home-reading-cards-final.png`.
The existing inactive B01 server-upgrade warning remains unchanged.

## Citation-line correction

User clarified that the link belongs immediately after the Bukhari citation, not
in its own row. Both platforms now render the citation followed by
**Go to source ↗** in a warm beige accent. Light mode uses #796641 for contrast;
dark uses the existing restrained gold #B8AE86. No standalone link block or underline.
The link remains one accessible source action; the URL/content is unchanged.

Relevant code: native nested `HomeText` link inside the citation text;
web `.h-source-line` with inline anchor `.h-source-link`. Existing gentle-note
simplification retained. Browser evidence: `docs/home-inline-source-evidence/`.
Dark 360px bottom capture inspected: source and link share the citation line.
TypeScript, 116 native tests / 21 suites, 38 website tests and eight browser cases
passed. Native style assertion uses `StyleSheet.flatten` for the actual composed
text styles, after an initial assertion incorrectly read an array as an object.

Corrected inline version built successfully in **3m03s** and installed on the
connected phone. Live dark Home capture confirms the beige **Go to source ↗** is
immediately after the Bukhari reference on the same line. No matching fatal,
JavaScript or bundle errors in recent process logs. Private capture:
`barakah-device-validation/home-inline-source-final.png` (outside Git).
