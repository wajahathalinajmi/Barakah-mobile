# Barakah · Living Sanctuary

The HTML files below are the visual baseline. Preserve their composition, hierarchy, typography, spacing, materials, and light and dark treatments. The approved decisions in this document govern the named interactions where a prototype differs. The HTML describes the design target. The existing app's accepted Home remains in use, and the earlier Android preview and mockups did not receive visual approval.

## Screen references

| Surface | Visual reference | Design intent |
|---|---|---|
| Home | [Living Sanctuary](references/barakah_the_living_sanctuary.html) | An open folio with a light-changing prayer arch, six chronological timing anchors, Quran and Adhkar resume, and sourced daily Hadith. Keep date, prayer and personal practice functions. The new Home remains a target. See the [accepted existing Home references](https://github.com/wajahathalinajmi/Barakah-mobile/tree/dedb02275ff3915a1e316a2450e2907a010068e6/docs/design-reference). |
| Quran index | [Quiet Surah Index](references/barakah_quiet_surah_index_elevated_tactile_edition.html) | Inline search, a visible Continue anchor, bilingual editorial rows with subtle hairlines, and an 8 × 12px Sanctuary Gold ribbon tick on bookmarked surahs. The active Quran tab has a 0.75px gold cradle. The full-size ribbon belongs to the Quran reader canvas. |
| Study and commentary | [Illuminated Reader and Editorial Expand](references/barakah_quran_reader_illuminated_light_editorial_expand.html) | Verse-focused Arabic and translation. Full-page commentary with attribution and precise return to the invoking passage. |
| Quran modes | [Pure Mushaf and Illuminated Study](references/barakah_unified_quran_reader_pure_mushaf_illuminated_study.html) | Full-bleed reading with a silk ribbon and Mode / Jump / Audio & Settings. Preserve Quran text, shaping, Tajweed, source, page and verse identity, bookmarks, and resume. A 15-line edition requires a verified page map and authorized font and source. |
| Dhikr and Adhkar | [Dhikr and Adhkar](references/barakah_dhikr_adhkar_visual_anchor_comparison.html) | Time-aware index, inline search, quiet text tabs, and an airy guided reader. Mihrab progress belongs to guided Adhkar and supplications. The beaded thread belongs to Free Tasbih. |
| Hadith | [Three-Book Hadith Sanctuary](references/barakah_hadith_experience_3_book_sanctuary.html) | Bilingual collection index and reading folio. Keep verifiable references, attribution and grading, full-page chain and context, and a Language / Jump / Share dock. Exported artwork must preserve the quotation, source and official Barakah mark. |

**Quiet Surah Index approval · 2026-12-13.** The owner approved and locked the Obsidian and Parchment HTML reference captures, including the clear status bar, the gold Quran tab cradle, and the saved-row ribbon ticks. Subsequent native visual refinements use near-flat Parchment `#F6F2E9` and Obsidian `#0B1210` with a wide wash centered behind the list at 7% and 8% opacity respectively. Inactive index tabs and navigation icons use contrast-safe muted ink. A soft local gold glow sits beneath the selected Quran icon.

## Shared design

- Paper and ink use the forest and parchment surfaces, restrained gold ornament, fine grain and hairlines. Match each HTML layout. Use Amiri for applicable Arabic, Newsreader for editorial prose and DM Sans for controls. Preserve the native Quran renderer and source-specific typography. Reserve the five-tab hairline cradle for primary navigation. Reading and listening canvases are full-bleed with quiet, unboxed controls.
- Use accessible action gold for controls and links, light `#795820` and dark `#C9A45C` on the intended flat surfaces. Use readable secondary ink, light `#565E58` and dark `#9AA6A0`. Keep decorative gold separate. Verify text at 4.5:1, or 3:1 for qualifying large text, and essential controls at 3:1. Give controls at least 48 × 48dp effective touch areas. Support larger text, right-to-left layout, visible focus and reduced motion without obscuring a passage or action.
- Use the HTML reader’s typography and composition as the starting point. Center short passages slightly above the visual midpoint and let long passages scroll. Keep the header and controls reachable through resizing. Keep an honorific with the preceding name in translated commentary through layout. Preserve canonical text.
- Keep Editorial Expand full-page. Show source attribution even when virtue or commentary is present. The guided Adhkar dock reads **Contents / Source / Save**. Source opens the attribution directly. Save and the ribbon reflect one bookmark state. The ribbon settles after a toggle. Respect system haptics and sound preferences, and provide stable reduced-motion states.
- Transition the Home atmosphere across pre-Fajr indigo, Fajr lavender, sunrise peach, Dhuhr blue, Asr amber, Maghrib rose, Isha green-black and late-night forest. Use verified local prayer timing. Keep sunrise informational and make the next prayer legible without color alone. Use a neutral surface when timing is unavailable. Preserve the existing foreground audio behavior wherever the full Listening Sanctuary is unavailable.

## Token reference

Extracted from the CSS custom properties of the HTML references. The HTML is the baseline. The App column is `src/features/sanctuary/material.ts`. A dash means the reference does not define that role under the extracted property names. Regenerate this section when a reference changes.

### Dark

| Role | Surah index | Reader · editorial | Reader · unified | Dhikr | Hadith | Home | **App** |
|---|---|---|---|---|---|---|---|
| canvas | #0B1214 | #0B1317 | #0B1317 | #0B120F | #0D1210 | — | #0B1210 |
| surface | — | — | — | #111915 | #121A16 | — | #111B17 |
| ink | #F3EFE6 | #EDE7DB | #EDE7DB | #F2EDE4 | #F2ECE1 | — | #ECE7DC |
| ink soft | rgba(243,239,230,0.82) | rgba(237,231,219,0.80) | rgba(237,231,219,0.80) | rgba(242,237,228,0.80) | rgba(242,236,225,0.84) | — | #9AA6A0 |
| muted | rgba(243,239,230,0.45) | rgba(237,231,219,0.50) | rgba(237,231,219,0.48) | rgba(242,237,228,0.48) | #9AA59E | — | #5F6D67 |
| gold | #D4AF6A | #E6CFA3 | #E6CFA3 | #C8A96A | #C9A96E | — | #C9A45C |
| gold deep | #A68342 | #B8965C | #B69358 | #96783C | #96773E | — | — |
| hairline | rgba(243,239,230,0.12) | rgba(237,231,219,0.12) | rgba(237,231,219,0.12) | rgba(242,237,228,0.12) | rgba(242,236,225,0.11) | — | rgba(201,164,92,.18) |

### Light

| Role | Surah index | Reader · editorial | Reader · unified | Dhikr | Hadith | Home | **App** |
|---|---|---|---|---|---|---|---|
| canvas | #F6F1E6 | #F6F2E9 | #F6F2E9 | #F6F1E7 | #F5F1E8 | — | #F6F2E9 |
| surface | — | — | — | #EFE8DA | #EDE6D8 | — | #EFE9DC |
| ink | #1C1915 | #1A1815 | #1C1B18 | #1C1915 | #1C1A17 | #1C1B18 | #1C1F1D |
| ink soft | rgba(28,25,21,0.82) | rgba(26,24,21,0.80) | rgba(28,27,24,0.80) | rgba(28,25,21,0.80) | rgba(28,26,23,0.84) | rgba(28,27,24,0.72) | #565E58 |
| muted | rgba(28,25,21,0.45) | rgba(26,24,21,0.52) | rgba(28,27,24,0.50) | rgba(28,25,21,0.48) | #6E685F | rgba(28,27,24,0.48) | #8E928C |
| gold | #A67C37 | #9E7C41 | #A8894B | #9A7B3E | #9E7B3B | #9A7B4F | #9A7635 |
| gold deep | #7E5B22 | #7B5D2A | #826632 | #735927 | #7B5E2C | — | #795820 (action) |
| hairline | rgba(28,25,21,0.12) | rgba(26,24,21,0.12) | rgba(28,27,24,0.12) | rgba(28,25,21,0.12) | rgba(28,26,23,0.11) | rgba(28,27,24,0.13) | rgba(154,118,53,.22) |

### Fonts

| Screen | Arabic | Serif | Sans |
|---|---|---|---|
| Surah index | Amiri | Newsreader | DM Sans |
| Reader · editorial | Amiri Quran | Newsreader | DM Sans |
| Reader · unified | Amiri Quran | Newsreader | DM Sans |
| Dhikr | Amiri | Newsreader | DM Sans |
| Hadith | Amiri | Newsreader | DM Sans |
| Home | — | Newsreader | DM Sans |

### Divergences awaiting an owner decision

- Dark canvas: the references use four values (#0B1214, #0B1317, #0B120F, #0D1210). The app uses #0B1210, which appears in none of them.
- Dark gold: #D4AF6A (Surah index), #E6CFA3 (both readers), #C8A96A (Dhikr), #C9A96E (Hadith). The app uses #C9A45C.
- Hairlines: the references use an ink-family tint at 11 to 13 percent. The app uses gold at 18 percent in dark mode and 22 percent in light mode.
- Secondary and muted text: the references generally use ink at reduced alpha. Hadith defines solid muted colours in both modes. The app uses solid colours for both roles.
- Light gold: the references use #A67C37 (Surah index), #9E7C41 (editorial reader), #A8894B (unified reader), #9A7B3E (Dhikr), #9E7B3B (Hadith) and #9A7B4F (Home). The app uses #9A7635, with #795820 for controls as the documented accessibility exception.
- Home: its reference has only a light treatment. No dark Home reference exists.
- Quran readers: both references specify Amiri Quran. Sanctuary's font map ships Amiri and its variants. The native Quran renderer retains its source-specific fonts.

For each item the owner chooses the reference value, the app value, or a new shared value. Until then code stays unchanged.
