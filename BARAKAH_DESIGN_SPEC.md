# BARAKAH — THE LIVING SANCTUARY
## Master Design & Technical Handoff Specification (Phase 4)

> **Instructions for Coding Agent:** Read this entire specification and inspect the existing codebase, assets, and local datasets before editing any files. Propose an implementation plan starting with the shared Design Tokens and Materiality Layer before building individual screens.

---

## 1. Core Philosophy & Non-Negotiable Rules

**Barakah** is a minimalist Islamic sanctuary app that bridges modern digital utility with the archival materiality of an illuminated manuscript. Every screen must feel calm, tactile, and distraction-free.

### Strict Anti-Patterns (NEVER DO THESE)
- **No boxed cards:** Never wrap list rows, daily verses, Hadiths, or Adhkar in rounded rectangles, elevated cards, or bordered boxes.
- **No drop shadows:** Depth comes exclusively from typography, whitespace, subtle luminance, and archival surface grain.
- **No heavy dividers or pill buttons:** Use ultra-fine `0.75px` hairlines and quiet text actions.
- **No decorative stock imagery or cluttered chrome:** Typography and empty space are the primary visual elements.
- **No overlapping navigation metaphors:** The gliding **Hairline Cradle** belongs *exclusively* to the 5-tab bottom navigation bar. In-page tabs use pure, unboxed text.

---

## 2. Design Tokens

### 2.1 Color System (Dual Archival Surfaces)

| Token | Deep Obsidian-Forest (Dark — Default) | Warm Parchment (Light) | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-primary` | `#0B1210` | `#F6F2E9` | Main viewport canvas |
| `--bg-elevated` | `#111B17` | `#EFE9DC` | Editorial Expand sheets, bottom dock |
| `--ink-primary` | `#ECE7DC` | `#1C1F1D` | Primary Arabic & English reading text |
| `--ink-secondary` | `#9AA6A0` | `#636964` | Metadata, chapter numbers, narrator lines |
| `--ink-muted` | `#5F6D67` | `#8E928C` | Inactive tabs, subtle timestamps, placeholders |
| `--gold-sanctuary` | `#C9A45C` | `#9A7635` | Primary accent, active indicators, Mihrab, Silk Ribbon |
| `--gold-glow` | `rgba(201, 164, 92, 0.14)` | `rgba(154, 118, 53, 0.12)` | Ambient radial Sanctuary light pool & tap ripples |
| `--hairline-subtle` | `rgba(201, 164, 92, 0.18)` | `rgba(154, 118, 53, 0.22)` | `0.75px` structural hairlines & resting Mihrab frame |
| `--hairline-active` | `#C9A45C` | `#9A7635` | Focused search hairline, active progress, illuminated Mihrab |

### 2.2 Typography

| Role | Font Family | Style & Metrics |
| :--- | :--- | :--- |
| **Arabic Calligraphy** | `Amiri` (and Uthmani / KFGQPC HAFS for Pure Mushaf) | Vocalized, RTL, generous line-height (`2.0–2.3`), monumental scale |
| **Editorial Prose** | `Newsreader` (Regular & Italic) | English translations, screen titles, Hadith *Matn*, reflections (`1.6–1.75` line-height) |
| **Functional UI** | `DM Sans` (Regular & Medium) | Tabs, breadcrumbs, uppercase labels (`0.12em–0.16em` tracking), tabular numerals (`tabular-nums`) for all counters and verse/Hadith numbers |

### 2.3 Materiality, Lines & Physics
- **Archival Paper & Stone Grain:** Full-viewport non-interactive (`pointer-events: none`) noise texture overlay across all screens. Calibrated to `~2.8%` opacity (`soft-light`) on Warm Parchment and `~3.2%` opacity (`overlay`) on Deep Obsidian-Forest.
- **Line Weights:** `0.75px` (or `StyleSheet.hairlineWidth` / crisp sub-pixel stroke) for all structural rules, Mihrab frames, and Silk Tasbih threads. `2px` reserved for bottom linear progress hairlines where applicable.
- **Motion & Haptics:**
  - Use 120Hz spring physics for transitions, sheet glides, and ribbon pulls.
  - **Micro-haptics:** Light impact on every Dhikr tap; crisp selection tick on Ayah/Hadith swipe or tab switch; warm double-pulse haptic on Dhikr target completion.

---

## 3. Shared Interaction Patterns

1. **5-Tab Bottom Bar & Hairline Cradle:**
   - Houses the primary app tabs. The active tab is anchored by the gliding Sanctuary Gold **Hairline Cradle**.
   - **Full-Bleed Immersion Rule:** Entering any reading, listening, or contemplation canvas dissolves the 5-tab bar completely.
2. **Inline Search Bar:**
   - Unboxed, transparent input resting on a subtle bottom hairline. On focus, a Sanctuary Gold hairline illuminates smoothly from the center outward.
3. **Silk Bookmark Ribbon:**
   - Physical swallowtail bookmark anchored to the top-right edge of reading/dhikr canvases. Tapping pulls/toggles saved state with haptic feedback (and subtle chime where audio is enabled).
   - **Index Indicator:** Saved items/chapters display a miniature `8×12px` Sanctuary Gold silk-ribbon tick on their index row.
4. **Editorial Expand (`↗`):**
   - Full-page, borderless reading sheet (never a cramped bottom modal card) used for Tafsir/context, Dhikr virtues, and Hadith *Isnad* (chain & grading).
5. **Unified 3-Icon Book Dock:**
   - Minimal bottom control bar on reading canvases containing exactly three quiet controls tailored to the reading mode.

---

## 4. Locked Screen Specifications

### Screen 1: Living Sanctuary Home (Home Folio)
- **Layout:** Calm, unboxed vertical folio resting directly on the archival canvas—prayer/time-aware header, quick resume anchors (Quran, Adhkar), and the **Daily Hadith Folio**.
- **Daily Hadith Folio:**
  - Frameless on the canvas, anchored by `0.75px` Sanctuary Gold top and bottom hairlines with a centered geometric diamond (`◆`).
  - **Top Row:** Quiet uppercase `DM Sans` label (`DAILY HADITH`) on the left; source (`Sahih al-Bukhari · 6018`) on the right.
  - **Body:** Breathable `Newsreader` prose for the English translation, with a quiet one-tap `Show Arabic / Hide Arabic` toggle that smoothly reveals vocalized `Amiri` Arabic above it.
  - **Footer:** Narrator attribution (*"Narrated by Abu Hurairah (RA)"*) on the left; three quiet micro-actions on the right: **Silk Bookmark**, **Archival Share**, and **`↗`** (jumps directly to that Hadith inside its chapter in the Hadith Reading Folio).

---

### Screen 2: Quiet Surah Index
- **Header:** Unboxed `Quran` title + center-illuminating inline search (search by Surah name, number, or meaning).
- **Resume Anchor:** Single unboxed line directly beneath search (`Continue — Surah Al-Kahf · Ayah 10 →`).
- **List Rows:** Unboxed typographic rows separated only by generous breathing room and subtle `0.75px` hairlines:
  - Left: Tabular Surah number + English title & revelation/verse metadata.
  - Right: `Amiri` Arabic Surah name + miniature `8×12px` Sanctuary Gold silk-ribbon tick if bookmarked.

---

### Screen 3: Quran Reader (Dual Mode)
Dissolves the 5-tab bar into full-bleed immersion with a top-right Silk Bookmark Ribbon and the unified **3-Icon Book Dock** (Mode Switch, Surah/Ayah Jump, Audio/Settings).

- **Mode A — Pure Mushaf:**
  - Monumental 15-line Madani page presentation.
  - Zero borders, zero translation clutter—pure Uthmani calligraphy framed by archival parchment/obsidian whitespace.
- **Mode B — Illuminated Study:**
  - Verse-by-verse focal reading with vocalized Arabic, `Newsreader` translation, and magnetic Ayah snap.
  - Tap to open **Editorial Expand (`↗`)** for Tafsir, word context, or personal reflections without leaving the sanctuary feel.

---

### Screen 4: Listening Sanctuary
- Full-bleed audio contemplation surface sharing the exact Obsidian/Parchment materiality and archival grain.
- Subtle breathing Sanctuary Gold radial light pool synchronized with playback state.
- Minimalist typography showing current Surah, reciter, and active Ayah (optional calm synchronized verse display).
- Unboxed playback controls (play/pause, skip, reciter selector, sleep timer) anchored by a `0.75px`/`2px` Sanctuary Gold progress hairline—zero bulky media-player boxes.

---

### Screen 5: Dhikr & Adhkar (Time-Aware Index + Dual-Instrument Canvas)

#### 5.1 Time-Aware Editorial Index
- **Header & Search:** Unboxed `Dhikr` header + center-illuminating inline search.
- **Dynamic Time-of-Day Opener:** Contextual focal line beneath search (e.g., `Morning Adhkar · 0 / 5 →`, `Evening Adhkar`, `Before Sleep`) adapting automatically to local time.
- **Pure Text Tabs:** `Daily` · `Hisnul Muslim` · `Prophetic` · `Saved` (no Hairline Cradle).
- **Free Tasbih Entry:** Dedicated quiet trigger to enter Free Tasbih (`33 → 99 → ∞`).

#### 5.2 Tap-Anywhere Tactile Canvas
- **Full-Screen Counter:** The entire viewport is the tap target. Every interactive control (back, silk ribbon, virtue expand, reset) stops event propagation so taps never misfire.
- **Tap Feedback:** Radial Sanctuary Gold ink ripple at tap coordinates, crisp micro-haptic, optional warm subtle bead-tick audio, and **magnetic auto-advance** with a serene completion bloom when the target count is reached.
- **Editorial Expand:** Quiet `Virtue & Context ↗` trigger opens the full-page borderless reflection sheet.

#### 5.3 Strict Dual-Instrument Visual Boundary (CRITICAL)
Both instruments share identical `0.75px` Sanctuary Gold stroke weight and archival grain, but **must never appear together on the same screen**:
1. **Perimeter Mihrab Line — Exclusively for Adhkar, *Hisnul Muslim*, & Prophetic Duas:**
   - An ultra-fine `0.75px` pointed-arch hairline framing the outer margins of the viewport.
   - Illuminates symmetrically in Sanctuary Gold from bottom-center up both sides to meet at the top apex as the user progresses through repetitions. Scales cleanly for both short phrases and 10-line duas.
2. **Silk Tasbih Thread — Exclusively for Free Tasbih:**
   - A shallow `0.75px` catenary arc resting in the negative space *beneath* the typography.
   - Micro-beads illuminate one by one in Sanctuary Gold with each tap. Never crosses behind the Arabic text.

---

### Screen 6: 3-Book Hadith Library, Reading Folio & Archival Share

#### 6.1 3-Book Library Index
- **Collections:** **Sahih al-Bukhari**, **Sahih Muslim**, **Jami' at-Tirmidhi**.
- **Header & Search:** Unboxed `Hadith` title + center-illuminating inline search across keywords, narrators, and exact Hadith numbers.
- **Resume Line:** Unboxed line (`Continue — Sahih al-Bukhari · 42 →`).
- **Pure Text Switcher:** `Bukhari` · `Muslim` · `Tirmidhi` · `Saved`.
- **Chapter (*Kitab*) Rows:** Unboxed typographic rows mirroring the Surah Index (`02 · Book of Faith` on left; Arabic title `كتاب الإيمان`, Hadith count, and `8×12px` silk-ribbon tick on right).

#### 6.2 Hadith Reading Folio
- **Full-Bleed *Matn*-First Stage:** Dissolves the 5-tab bar. Quiet top breadcrumb (`Sahih al-Bukhari · Book of Faith · 13`) paired with a muted-gold authenticity grade (`Sahih`).
- **Typography:** Vocalized `Amiri` Arabic and `Newsreader` English translation floating in the archival canvas.
- **Collapsible *Isnad*:** Displays only the primary companion (*"Narrated by Anas ibn Malik (RA)"*) by default. Tapping **`Chain & Grading ↗`** opens the borderless Editorial Expand sheet with the full *Isnad*, book/chapter reference, and grading metadata.
- **Navigation:** Horizontal folio glide (swipe left/right) across sequential Hadiths in the chapter, tracked by a subtle bottom progress hairline.
- **Top-Right Silk Bookmark Ribbon** + **Unified 3-Icon Book Dock:**
  1. **View Mode:** Cycle `Arabic + English`, `English Only`, `Arabic Only`.
  2. **Chapter Jump (`13 / 58`):** Quick jump to any Hadith number in the chapter/book.
  3. **Archival Share:** Launches the Archival Share Sheet.

#### 6.3 Archival Share Sheet (Signature Feature)
- Renders the selected Hadith (or Quran Ayah) into a print-grade exportable PNG for WhatsApp, Stories, and native share sheets.
- **Controls:** Paper (`Obsidian` / `Parchment`), Format (`Folio 4:5` / `Story 9:16`), and `Arabic` visibility toggle.
- **Visual Composition:** Archival paper/stone grain + `0.75px` **Perimeter Mihrab Line** framing the quote + source attribution + bottom colophon.
- **Colophon Logo Rule (IMPORTANT):** Place the **official Barakah logo asset** (monochrome Sanctuary Gold vector/PNG from the project's assets folder) directly beside the `BARAKAH` wordmark. **Do not generate or substitute a placeholder SVG emblem.**

---

## 5. Recommended Phase 4 Implementation Order

1. **Audit Existing Codebase:** Map current stack, navigation setup, local Quran/Adhkar/Hadith datasets, and locate the official Barakah logo asset.
2. **Foundation Layer:** Implement Theme Tokens (Obsidian-Forest & Warm Parchment), Typography scale (`Amiri`, `Newsreader`, `DM Sans`), `ArchivalGrain` overlay, `0.75px` Hairline primitives, Haptics utility, and the 5-tab **Hairline Cradle** bar.
3. **Shared Components:** Build `InlineSearch`, `SilkBookmarkRibbon`, `EditorialExpandSheet`, `UnifiedBookDock`, `PerimeterMihrabFrame`, `SilkTasbihThread`, and `ArchivalShareRenderer`.
4. **Screen-by-Screen Integration:** Wire in order: Home Folio → Quiet Surah Index & Quran Reader → Listening Sanctuary → Dhikr & Adhkar → 3-Book Hadith Library & Share.
5. **Visual QA Pass:** Verify every screen against Section 1 (Strict Anti-Patterns) in both Obsidian-Forest and Warm Parchment themes.