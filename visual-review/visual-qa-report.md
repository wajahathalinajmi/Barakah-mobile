# Visual QA report

Images preserve native pixels, with HTML on the left and Android on the right. Geometry uses HTML DOM boxes and Android accessibility bounds (which can include tap areas and clipping). Safe-area clearances use the declared top and bottom chrome masks. Negative clearance means an element enters the masked band.

Typography values labeled Android source are bindings, not runtime glyph measurements. Android accessibility dumps do not expose line breaks, typeface resolution, or per-glyph font fallback. Any missing evidence is marked unavailable.

## dhikr-index-dark

Mean RGB delta **3.90%** · Changed pixels **99.88%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 4.6 / 53.8 / 4.7 / 591.6 | 24.0 / 33.0 / 24.0 / 598.0 | +19.4 / -20.8 / +19.3 / +6.4 | -0.2 / 591.6 → 9.0 / 574.0 |
| Title | 28.0 / 63.5 / 28.0 / 729.1 | 24.0 / 33.0 / 24.0 / 759.0 | -4.0 / -30.5 / -4.0 / +29.9 | 9.5 / 729.1 → 9.0 / 735.0 |
| Search | 52.4 / 118.8 / 53.7 / 690.6 | 49.0 / 81.0 / 24.0 / 697.0 | -3.4 / -37.8 / -29.7 / +6.4 | 64.8 / 690.6 → 57.0 / 673.0 |
| First row | 28.0 / 255.8 / 232.8 / 550.7 | 24.0 / 228.0 / 24.0 / 542.0 | -4.0 / -27.8 / -208.8 / -8.7 | 201.8 / 550.7 → 204.0 / 518.0 |
| Bottom dock | 4.6 / 736.3 / 4.7 / 9.8 | 10.0 / 754.0 / 10.0 / 24.0 | +5.4 / +17.7 / +5.3 / +14.2 | 682.3 / 9.8 → 730.0 / 0.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 9 line(s), clipped: False. Android line layout unavailable |
| Title | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 29px / 34.22px | Newsreader / 29dp / 34dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Search | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (31 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 0 line(s), clipped: False. Android line layout unavailable |
| First row | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (14 glyphs, bundled)) / 15.5px / normal | DM Sans / 15.5dp / 21dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #0B120F | #080C0B |
| `bgGlowCenter` | #111915 | #0F1816 |
| `inkPrimary` | #F2EDE4 | #F2EFE9 |
| `inkTranslation` | rgba(242, 237, 228, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(242, 237, 228, 0.48) | #7D8882 |
| `goldPrimary` | #C8A96A | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-reader-dark

Mean RGB delta **4.24%** · Changed pixels **99.83%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 1.5 / 14.5 / 1.5 / 729.2 | 16.0 / 27.0 / 68.0 / 751.0 | +14.5 / +12.5 / +66.5 / +21.8 | -39.5 / 729.2 → 3.0 / 727.0 |
| Title | 42.2 / 68.1 / 229.6 / 741.1 | 16.0 / 27.0 / 231.0 / 751.0 | -26.2 / -41.1 / +1.4 / +9.9 | 14.1 / 741.1 → 3.0 / 727.0 |
| Arabic | 31.2 / 296.5 / 31.2 / 404.0 | 23.0 / 96.0 / 23.0 / 129.0 | -8.2 / -200.5 / -8.2 / -275.0 | 242.5 / 404.0 → 72.0 / 105.0 |
| Translation | 31.2 / 457.7 / 31.2 / 319.8 | 23.0 / 431.3 / 23.0 / 345.3 | -8.2 / -26.3 / -8.2 / +25.6 | 403.7 / 319.8 → 407.3 / 321.3 |
| Counter | 140.4 / 768.4 / 140.4 / 21.9 | 138.0 / 742.0 / 138.0 / 36.0 | -2.4 / -26.4 / -2.4 / +14.1 | 714.4 / 21.9 → 718.0 / 12.0 |
| Bottom dock | 1.5 / 758.5 / 1.5 / -7.9 | 29.0 / 742.0 / 29.0 / 36.0 | +27.5 / -16.5 / +27.5 / +43.9 | 704.5 / -7.9 → 718.0 / 12.0 |
| Ribbon | 315.0 / 14.5 / 27.3 / 726.2 | 307.0 / 24.0 / 17.0 / 718.0 | -8.0 / +9.5 / -10.3 / -8.2 | -39.5 / 726.2 → 0.0 / 694.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (14 glyphs, bundled)) / 13.5px / normal | AppBody (DM Sans) / inherited / inherited | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (59 glyphs, bundled)) / 34px / 63.24px | Amiri Regular / 34dp / 63dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (77 glyphs, bundled)) / 15.5px / 24.49px | Newsreader Italic / 15.5dp / 24.5dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Counter | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (6 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 3 line(s), clipped: False. Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #0B120F | #080C0B |
| `bgGlowCenter` | #111915 | #0F1816 |
| `inkPrimary` | #F2EDE4 | #F2EFE9 |
| `inkTranslation` | rgba(242, 237, 228, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(242, 237, 228, 0.48) | #7D8882 |
| `goldPrimary` | #C8A96A | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-counted-dark

Mean RGB delta **4.19%** · Changed pixels **99.83%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 0.0 / 0.0 / 0.0 / 743.0 | 16.0 / 27.0 / 68.0 / 751.0 | +16.0 / +27.0 / +68.0 / +8.0 | -54.0 / 743.0 → 3.0 / 727.0 |
| Title | 41.0 / 54.0 / 230.0 / 755.0 | 16.0 / 27.0 / 231.0 / 751.0 | -25.0 / -27.0 / +1.0 / -4.0 | 0.0 / 755.0 → 3.0 / 727.0 |
| Arabic | 30.0 / 284.3 / 30.0 / 415.2 | 23.0 / 96.0 / 23.0 / 127.0 | -7.0 / -188.3 / -7.0 / -288.2 | 230.3 / 415.2 → 72.0 / 103.0 |
| Translation | 30.0 / 446.8 / 30.0 / 330.3 | 23.0 / 432.3 / 23.0 / 344.3 | -7.0 / -14.4 / -7.0 / +14.1 | 392.8 / 330.3 → 408.3 / 320.3 |
| Counter | 140.0 / 760.0 / 140.0 / 30.0 | 138.0 / 742.0 / 138.0 / 36.0 | -2.0 / -18.0 / -2.0 / +6.0 | 706.0 / 30.0 → 718.0 / 12.0 |
| Bottom dock | 0.0 / 750.0 / 0.0 / 0.0 | 29.0 / 742.0 / 29.0 / 36.0 | +29.0 / -8.0 / +29.0 / +36.0 | 696.0 / 0.0 → 718.0 / 12.0 |
| Ribbon | 316.0 / 0.0 / 26.0 / 740.0 | 307.0 / 24.0 / 17.0 / 718.0 | -9.0 / +24.0 / -9.0 / -22.0 | -54.0 / 740.0 → 0.0 / 694.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (14 glyphs, bundled)) / 13.5px / normal | AppBody (DM Sans) / inherited / inherited | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (59 glyphs, bundled)) / 34px / 63.24px | Amiri Regular / 34dp / 63dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (77 glyphs, bundled)) / 15.5px / 24.49px | Newsreader Italic / 15.5dp / 24.5dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Counter | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (6 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 3 line(s), clipped: False. Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #0B120F | #080C0B |
| `bgGlowCenter` | #111915 | #0F1816 |
| `inkPrimary` | #F2EDE4 | #F2EFE9 |
| `inkTranslation` | rgba(242, 237, 228, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(242, 237, 228, 0.48) | #7D8882 |
| `goldPrimary` | #C8A96A | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-source-dark

Mean RGB delta **6.36%** · Changed pixels **99.82%** · excluded top 24dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 0.0 / 15.8 / 0.0 / 722.2 | 17.0 / 26.7 / 296.0 / 751.3 | +17.0 / +10.9 / +296.0 / +29.1 | 15.8 / 722.2 → 2.7 / 727.3 |
| Title | 126.7 / 71.8 / 125.7 / 741.2 | Unavailable | Unavailable | 71.8 / 741.2 → Unavailable |
| Arabic | 26.0 / 127.8 / 26.0 / 595.6 | Unavailable | Unavailable | 127.8 / 595.6 → Unavailable |
| Translation | 26.0 / 297.4 / 26.0 / 473.0 | Unavailable | Unavailable | 297.4 / 473.0 → Unavailable |
| Attribution | 26.0 / 482.7 / 26.0 / 318.1 | 24.0 / 526.0 / 24.0 / 50.0 | -2.0 / +43.3 / -2.0 / -268.1 | 482.7 / 318.1 → 502.0 / 26.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (16 glyphs, bundled)) / 16px / normal | Unavailable | HTML 4 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (16 glyphs, bundled)) / 10px / normal | DM Sans / 10.5dp / 16dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (59 glyphs, bundled)) / 27px / 51.3px | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (77 glyphs, bundled)) / 16px / 27.84px | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Attribution | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (17 glyphs, bundled)) / 14.5px / 25.23px | Newsreader Italic / 16dp / 25dp | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #0B120F | #080C0B |
| `bgGlowCenter` | #111915 | #0F1816 |
| `inkPrimary` | #F2EDE4 | #F2EFE9 |
| `inkTranslation` | rgba(242, 237, 228, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(242, 237, 228, 0.48) | #7D8882 |
| `goldPrimary` | #C8A96A | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-saved-dark

Mean RGB delta **3.53%** · Changed pixels **99.88%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 3.7 / 51.8 / 3.7 / 592.7 | 24.0 / 36.0 / 24.0 / 598.0 | +20.3 / -15.8 / +20.3 / +5.3 | -2.2 / 592.7 → 12.0 / 574.0 |
| Title | 27.2 / 61.6 / 27.2 / 730.8 | 24.0 / 36.0 / 24.0 / 756.0 | -3.2 / -25.6 / -3.2 / +25.2 | 7.6 / 730.8 → 12.0 / 732.0 |
| Search | 51.7 / 117.2 / 53.1 / 692.1 | 49.0 / 84.0 / 24.0 / 694.0 | -2.7 / -33.2 / -29.1 / +1.9 | 63.2 / 692.1 → 60.0 / 670.0 |
| First row | 42.9 / 254.9 / 154.6 / 551.5 | 24.0 / 259.0 / 24.0 / 533.0 | -18.9 / +4.1 / -130.6 / -18.5 | 200.9 / 551.5 → 235.0 / 509.0 |
| Bottom dock | 3.7 / 737.8 / 3.7 / 7.8 | 10.0 / 754.0 / 10.0 / 24.0 | +6.3 / +16.2 / +6.3 / +16.2 | 683.8 / 7.8 → 730.0 / 0.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 10 line(s), clipped: False. Android line layout unavailable |
| Title | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 29px / 34.22px | Newsreader / 29dp / 34dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Search | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (31 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 0 line(s), clipped: False. Android line layout unavailable |
| First row | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (66 glyphs, bundled)) / 15.5px / normal | DM Sans / 15.5dp / 21dp | HTML 1 line(s), clipped: True. Android row titles are limited to one line; Saved truncation is visible in both Android captures. |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #0B120F | #080C0B |
| `bgGlowCenter` | #111915 | #0F1816 |
| `inkPrimary` | #F2EDE4 | #F2EFE9 |
| `inkTranslation` | rgba(242, 237, 228, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(242, 237, 228, 0.48) | #7D8882 |
| `goldPrimary` | #C8A96A | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-free-dark

Mean RGB delta **2.27%** · Changed pixels **99.84%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 0.0 / 0.0 / 0.0 / 743.0 | 16.0 / 27.0 / 146.0 / 87.7 | +16.0 / +27.0 / +146.0 / -655.3 | -54.0 / 743.0 → 3.0 / 63.7 |
| Title | 41.0 / 54.0 / 258.0 / 755.0 | 16.0 / 27.0 / 257.3 / 751.0 | -25.0 / -27.0 / -0.7 / -4.0 | 0.0 / 755.0 → 3.0 / 727.0 |
| Arabic | 129.0 / 285.6 / 129.0 / 477.1 | 128.0 / 264.0 / 128.3 / 499.0 | -1.0 / -21.6 / -0.7 / +21.9 | 231.6 / 477.1 → 240.0 / 475.0 |
| Translation | 38.0 / 384.9 / 38.0 / 416.6 | Unavailable | Unavailable | 330.9 / 416.6 → Unavailable |
| Counter | 140.0 / 741.0 / 140.0 / 49.0 | 138.0 / 698.0 / 138.0 / 80.0 | -2.0 / -43.0 / -2.0 / +31.0 | 687.0 / 49.0 → 674.0 / 56.0 |
| Bottom dock | 0.0 / 733.0 / 0.0 / 0.0 | 29.0 / 698.0 / 29.0 / 80.0 | +29.0 / -35.0 / +29.0 / +80.0 | 679.0 / 0.0 → 674.0 / 56.0 |
| Ribbon | 316.0 / 0.0 / 26.0 / 740.0 | 307.0 / 24.0 / 17.0 / 718.0 | -9.0 / +24.0 / -9.0 / -22.0 | -54.0 / 740.0 → 0.0 / 694.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (8 glyphs, bundled)) / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (11 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (17 glyphs, bundled)) / 34px / 63.24px | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (48 glyphs, bundled)) / 15.5px / 24.49px | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Counter | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (5 glyphs, bundled)) / 13.5px / normal | DM Sans / 14dp / inherited | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 4 line(s), clipped: False. Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #0B120F | #080C0B |
| `bgGlowCenter` | #111915 | #0F1816 |
| `inkPrimary` | #F2EDE4 | #F2EFE9 |
| `inkTranslation` | rgba(242, 237, 228, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(242, 237, 228, 0.48) | #7D8882 |
| `goldPrimary` | #C8A96A | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## illuminated-study-dark

Mean RGB delta **4.42%** · Changed pixels **100.00%** · excluded top 44dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | Unavailable | 21.0 / 24.0 / 285.7 / 754.0 | Unavailable | Unavailable → 0.0 / 730.0 |
| Title | 134.0 / 253.1 / 134.0 / 533.7 | 21.0 / 39.0 / 285.7 / 769.0 | -113.0 / -214.1 / +151.7 / +235.3 | 209.1 / 509.7 → 15.0 / 745.0 |
| Arabic | Unavailable | 134.0 / 233.0 / 134.3 / 550.0 | Unavailable | Unavailable → 209.0 / 526.0 |
| Translation | 26.0 / 533.4 / 26.0 / 241.1 | 26.0 / 528.0 / 26.0 / 246.0 | +0.0 / -5.4 / +0.0 / +4.9 | 489.4 / 217.1 → 504.0 / 222.0 |
| Bottom dock | Unavailable | 57.7 / 746.0 / 57.3 / 32.0 | Unavailable | Unavailable → 722.0 / 8.0 |
| Ribbon | 322.0 / 0.0 / 22.0 / 740.0 | 307.0 / 24.0 / 17.0 / 754.0 | -15.0 / +24.0 / -5.0 / +14.0 | -44.0 / 716.0 → 0.0 / 730.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | Unavailable / — / — | Unavailable | Android line layout unavailable |
| Title | Amiri, serif (rendered: Amiri (17 glyphs, bundled)) / 28px / 39.2px | Unavailable | HTML 1 line(s), clipped: True. Android line layout unavailable |
| Arabic | Unavailable / — / — | Amiri Regular | Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (76 glyphs, bundled)) / 16.5px / 25.74px | Newsreader | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | Unavailable / — / — | Unavailable | Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | Unavailable | #080C0B |
| `bgGlowCenter` | Unavailable | #0F1816 |
| `inkPrimary` | #EDE7DB | #F2EFE9 |
| `inkTranslation` | rgba(237, 231, 219, 0.80) | #B8B4A8 |
| `inkMuted` | rgba(237, 231, 219, 0.50) | #7D8882 |
| `goldPrimary` | #E6CFA3 | #C9A45C |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/quran/IlluminatedStudyReader.tsx`, `src/features/sanctuary/SanctuarySurface.tsx`

## dhikr-index-light

Mean RGB delta **4.15%** · Changed pixels **93.09%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 4.6 / 53.8 / 4.7 / 591.6 | 24.0 / 36.0 / 24.0 / 598.0 | +19.4 / -17.8 / +19.3 / +6.4 | -0.2 / 591.6 → 12.0 / 574.0 |
| Title | 28.0 / 63.5 / 28.0 / 729.1 | 24.0 / 36.0 / 24.0 / 756.0 | -4.0 / -27.5 / -4.0 / +26.9 | 9.5 / 729.1 → 12.0 / 732.0 |
| Search | 52.4 / 118.8 / 53.7 / 690.6 | 49.0 / 84.0 / 24.0 / 694.0 | -3.4 / -34.8 / -29.7 / +3.4 | 64.8 / 690.6 → 60.0 / 670.0 |
| First row | 28.0 / 255.8 / 232.8 / 550.7 | 24.0 / 228.0 / 24.0 / 542.0 | -4.0 / -27.8 / -208.8 / -8.7 | 201.8 / 550.7 → 204.0 / 518.0 |
| Bottom dock | 4.6 / 736.3 / 4.7 / 9.8 | 10.0 / 754.0 / 10.0 / 24.0 | +5.4 / +17.7 / +5.3 / +14.2 | 682.3 / 9.8 → 730.0 / 0.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 9 line(s), clipped: False. Android line layout unavailable |
| Title | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 29px / 34.22px | Newsreader / 29dp / 34dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Search | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (31 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 0 line(s), clipped: False. Android line layout unavailable |
| First row | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (14 glyphs, bundled)) / 15.5px / normal | DM Sans / 15.5dp / 21dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #F6F1E7 | #F6F1E7 |
| `bgGlowCenter` | #EFE8DA | #FBF8F1 |
| `inkPrimary` | #1C1915 | #1C1915 |
| `inkTranslation` | rgba(28, 25, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(28, 25, 21, 0.48) | #8C8272 |
| `goldPrimary` | #9A7B3E | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-reader-light

Mean RGB delta **5.16%** · Changed pixels **99.98%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 1.5 / 14.5 / 1.5 / 729.2 | 16.0 / 27.0 / 68.0 / 751.0 | +14.5 / +12.5 / +66.5 / +21.8 | -39.5 / 729.2 → 3.0 / 727.0 |
| Title | 42.2 / 68.1 / 229.6 / 741.1 | 16.0 / 27.0 / 231.0 / 751.0 | -26.2 / -41.1 / +1.4 / +9.9 | 14.1 / 741.1 → 3.0 / 727.0 |
| Arabic | 31.2 / 296.5 / 31.2 / 404.0 | 23.0 / 96.0 / 23.0 / 129.0 | -8.2 / -200.5 / -8.2 / -275.0 | 242.5 / 404.0 → 72.0 / 105.0 |
| Translation | 31.2 / 457.7 / 31.2 / 319.8 | 23.0 / 431.3 / 23.0 / 345.3 | -8.2 / -26.3 / -8.2 / +25.6 | 403.7 / 319.8 → 407.3 / 321.3 |
| Counter | 140.4 / 768.4 / 140.4 / 21.9 | 138.0 / 742.0 / 138.0 / 36.0 | -2.4 / -26.4 / -2.4 / +14.1 | 714.4 / 21.9 → 718.0 / 12.0 |
| Bottom dock | 1.5 / 758.5 / 1.5 / -7.9 | 29.0 / 742.0 / 29.0 / 36.0 | +27.5 / -16.5 / +27.5 / +43.9 | 704.5 / -7.9 → 718.0 / 12.0 |
| Ribbon | 315.0 / 14.5 / 27.3 / 726.2 | 307.0 / 24.0 / 17.0 / 718.0 | -8.0 / +9.5 / -10.3 / -8.2 | -39.5 / 726.2 → 0.0 / 694.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (14 glyphs, bundled)) / 13.5px / normal | AppBody (DM Sans) / inherited / inherited | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (59 glyphs, bundled)) / 34px / 63.24px | Amiri Regular / 34dp / 63dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (77 glyphs, bundled)) / 15.5px / 24.49px | Newsreader Italic / 15.5dp / 24.5dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Counter | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (6 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 3 line(s), clipped: False. Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #F6F1E7 | #F6F1E7 |
| `bgGlowCenter` | #EFE8DA | #FBF8F1 |
| `inkPrimary` | #1C1915 | #1C1915 |
| `inkTranslation` | rgba(28, 25, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(28, 25, 21, 0.48) | #8C8272 |
| `goldPrimary` | #9A7B3E | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-counted-light

Mean RGB delta **5.12%** · Changed pixels **99.98%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 0.0 / 0.0 / 0.0 / 743.0 | 16.0 / 27.0 / 68.0 / 751.0 | +16.0 / +27.0 / +68.0 / +8.0 | -54.0 / 743.0 → 3.0 / 727.0 |
| Title | 41.0 / 54.0 / 230.0 / 755.0 | 16.0 / 27.0 / 231.0 / 751.0 | -25.0 / -27.0 / +1.0 / -4.0 | 0.0 / 755.0 → 3.0 / 727.0 |
| Arabic | 30.0 / 284.3 / 30.0 / 415.2 | 23.0 / 96.0 / 23.0 / 127.0 | -7.0 / -188.3 / -7.0 / -288.2 | 230.3 / 415.2 → 72.0 / 103.0 |
| Translation | 30.0 / 446.8 / 30.0 / 330.3 | 23.0 / 432.3 / 23.0 / 344.3 | -7.0 / -14.4 / -7.0 / +14.1 | 392.8 / 330.3 → 408.3 / 320.3 |
| Counter | 140.0 / 760.0 / 140.0 / 30.0 | 138.0 / 742.0 / 138.0 / 36.0 | -2.0 / -18.0 / -2.0 / +6.0 | 706.0 / 30.0 → 718.0 / 12.0 |
| Bottom dock | 0.0 / 750.0 / 0.0 / 0.0 | 29.0 / 742.0 / 29.0 / 36.0 | +29.0 / -8.0 / +29.0 / +36.0 | 696.0 / 0.0 → 718.0 / 12.0 |
| Ribbon | 316.0 / 0.0 / 26.0 / 740.0 | 307.0 / 24.0 / 17.0 / 718.0 | -9.0 / +24.0 / -9.0 / -22.0 | -54.0 / 740.0 → 0.0 / 694.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (14 glyphs, bundled)) / 13.5px / normal | AppBody (DM Sans) / inherited / inherited | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (59 glyphs, bundled)) / 34px / 63.24px | Amiri Regular / 34dp / 63dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (77 glyphs, bundled)) / 15.5px / 24.49px | Newsreader Italic / 15.5dp / 24.5dp | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Counter | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (6 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 3 line(s), clipped: False. Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #F6F1E7 | #F6F1E7 |
| `bgGlowCenter` | #EFE8DA | #FBF8F1 |
| `inkPrimary` | #1C1915 | #1C1915 |
| `inkTranslation` | rgba(28, 25, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(28, 25, 21, 0.48) | #8C8272 |
| `goldPrimary` | #9A7B3E | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-source-light

Mean RGB delta **6.38%** · Changed pixels **99.98%** · excluded top 24dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 0.0 / 20.0 / 0.0 / 718.0 | 17.0 / 26.7 / 296.0 / 751.3 | +17.0 / +6.7 / +296.0 / +33.3 | 20.0 / 718.0 → 2.7 / 727.3 |
| Title | 126.7 / 76.0 / 125.7 / 737.0 | Unavailable | Unavailable | 76.0 / 737.0 → Unavailable |
| Arabic | 26.0 / 132.0 / 26.0 / 591.4 | Unavailable | Unavailable | 132.0 / 591.4 → Unavailable |
| Translation | 26.0 / 301.6 / 26.0 / 468.8 | Unavailable | Unavailable | 301.6 / 468.8 → Unavailable |
| Attribution | 26.0 / 486.9 / 26.0 / 313.9 | 24.0 / 526.0 / 24.0 / 50.0 | -2.0 / +39.1 / -2.0 / -263.9 | 486.9 / 313.9 → 502.0 / 26.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (16 glyphs, bundled)) / 16px / normal | Unavailable | HTML 4 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (16 glyphs, bundled)) / 10px / normal | DM Sans / 10.5dp / 16dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (59 glyphs, bundled)) / 27px / 51.3px | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (77 glyphs, bundled)) / 16px / 27.84px | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Attribution | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (17 glyphs, bundled)) / 14.5px / 25.23px | Newsreader Italic / 16dp / 25dp | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #F6F1E7 | #F6F1E7 |
| `bgGlowCenter` | #EFE8DA | #FBF8F1 |
| `inkPrimary` | #1C1915 | #1C1915 |
| `inkTranslation` | rgba(28, 25, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(28, 25, 21, 0.48) | #8C8272 |
| `goldPrimary` | #9A7B3E | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-saved-light

Mean RGB delta **3.80%** · Changed pixels **93.08%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 3.7 / 51.8 / 3.7 / 592.7 | 24.0 / 36.0 / 24.0 / 598.0 | +20.3 / -15.8 / +20.3 / +5.3 | -2.2 / 592.7 → 12.0 / 574.0 |
| Title | 27.2 / 61.6 / 27.2 / 730.8 | 24.0 / 36.0 / 24.0 / 756.0 | -3.2 / -25.6 / -3.2 / +25.2 | 7.6 / 730.8 → 12.0 / 732.0 |
| Search | 51.7 / 117.2 / 53.1 / 692.1 | 49.0 / 84.0 / 24.0 / 694.0 | -2.7 / -33.2 / -29.1 / +1.9 | 63.2 / 692.1 → 60.0 / 670.0 |
| First row | 42.9 / 254.9 / 154.6 / 551.5 | 24.0 / 259.0 / 24.0 / 533.0 | -18.9 / +4.1 / -130.6 / -18.5 | 200.9 / 551.5 → 235.0 / 509.0 |
| Bottom dock | 3.7 / 737.8 / 3.7 / 7.8 | 10.0 / 754.0 / 10.0 / 24.0 | +6.3 / +16.2 / +6.3 / +16.2 | 683.8 / 7.8 → 730.0 / 0.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 16px / normal | Unavailable | HTML 10 line(s), clipped: False. Android line layout unavailable |
| Title | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (5 glyphs, bundled)) / 29px / 34.22px | Newsreader / 29dp / 34dp | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Search | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (31 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 0 line(s), clipped: False. Android line layout unavailable |
| First row | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (66 glyphs, bundled)) / 15.5px / normal | DM Sans / 15.5dp / 21dp | HTML 1 line(s), clipped: True. Android row titles are limited to one line; Saved truncation is visible in both Android captures. |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #F6F1E7 | #F6F1E7 |
| `bgGlowCenter` | #EFE8DA | #FBF8F1 |
| `inkPrimary` | #1C1915 | #1C1915 |
| `inkTranslation` | rgba(28, 25, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(28, 25, 21, 0.48) | #8C8272 |
| `goldPrimary` | #9A7B3E | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## dhikr-free-light

Mean RGB delta **3.31%** · Changed pixels **99.99%** · excluded top 54dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | 0.0 / 0.0 / 0.0 / 743.0 | 16.0 / 27.0 / 146.0 / 87.7 | +16.0 / +27.0 / +146.0 / -655.3 | -54.0 / 743.0 → 3.0 / 63.7 |
| Title | 41.0 / 54.0 / 258.0 / 755.0 | 16.0 / 27.0 / 257.3 / 751.0 | -25.0 / -27.0 / -0.7 / -4.0 | 0.0 / 755.0 → 3.0 / 727.0 |
| Arabic | 129.0 / 285.6 / 129.0 / 477.1 | 128.0 / 264.0 / 128.3 / 499.0 | -1.0 / -21.6 / -0.7 / +21.9 | 231.6 / 477.1 → 240.0 / 475.0 |
| Translation | 38.0 / 384.9 / 38.0 / 416.6 | Unavailable | Unavailable | 330.9 / 416.6 → Unavailable |
| Counter | 140.0 / 741.0 / 140.0 / 49.0 | 138.0 / 698.0 / 138.0 / 80.0 | -2.0 / -43.0 / -2.0 / +31.0 | 687.0 / 49.0 → 674.0 / 56.0 |
| Bottom dock | 0.0 / 733.0 / 0.0 / 0.0 | 29.0 / 698.0 / 29.0 / 80.0 | +29.0 / -35.0 / +29.0 / +80.0 | 679.0 / 0.0 → 674.0 / 56.0 |
| Ribbon | 316.0 / 0.0 / 26.0 / 740.0 | 307.0 / 24.0 / 17.0 / 718.0 | -9.0 / +24.0 / -9.0 / -22.0 | -54.0 / 740.0 → 0.0 / 694.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (8 glyphs, bundled)) / 16px / normal | Unavailable | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Title | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (11 glyphs, bundled)) / 13.5px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Arabic | Amiri, "Traditional Arabic", "Geeza Pro", serif (rendered: Amiri (17 glyphs, bundled)) / 34px / 63.24px | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (48 glyphs, bundled)) / 15.5px / 24.49px | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Counter | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif (rendered: DM Sans 9pt (5 glyphs, bundled)) / 13.5px / normal | DM Sans / 14dp / inherited | HTML 1 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | "DM Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif / 16px / normal | Unavailable | HTML 4 line(s), clipped: False. Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | #F6F1E7 | #F6F1E7 |
| `bgGlowCenter` | #EFE8DA | #FBF8F1 |
| `inkPrimary` | #1C1915 | #1C1915 |
| `inkTranslation` | rgba(28, 25, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(28, 25, 21, 0.48) | #8C8272 |
| `goldPrimary` | #9A7B3E | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/learn/DhikrScreen.tsx`, `src/features/learn/DhikrReader.tsx`, `src/features/learn/DhikrProgress.tsx`

## illuminated-study-light

Mean RGB delta **5.44%** · Changed pixels **100.00%** · excluded top 44dp and bottom 24dp.

### Geometry and safe areas

| Element | HTML L/T/R/B dp | Android L/T/R/B dp | Android − HTML dp | Safe top/bottom clearance HTML → Android dp |
|---|---|---|---|---|
| Header | Unavailable | 21.0 / 24.0 / 285.7 / 754.0 | Unavailable | Unavailable → 0.0 / 730.0 |
| Title | 134.0 / 253.1 / 134.0 / 533.7 | 21.0 / 39.0 / 285.7 / 769.0 | -113.0 / -214.1 / +151.7 / +235.3 | 209.1 / 509.7 → 15.0 / 745.0 |
| Arabic | Unavailable | 134.0 / 233.0 / 134.3 / 550.0 | Unavailable | Unavailable → 209.0 / 526.0 |
| Translation | 26.0 / 533.4 / 26.0 / 241.1 | 26.0 / 528.0 / 26.0 / 246.0 | +0.0 / -5.4 / +0.0 / +4.9 | 489.4 / 217.1 → 504.0 / 222.0 |
| Bottom dock | Unavailable | 57.7 / 746.0 / 57.3 / 32.0 | Unavailable | Unavailable → 722.0 / 8.0 |
| Ribbon | 322.0 / 0.0 / 22.0 / 740.0 | 307.0 / 24.0 / 17.0 / 754.0 | -15.0 / +24.0 / -5.0 / +14.0 | -44.0 / 716.0 → 0.0 / 730.0 |

### Typography and text

| Element | HTML computed family / size / leading | Android source binding | Wrapping or truncation evidence |
|---|---|---|---|
| Header | Unavailable / — / — | Unavailable | Android line layout unavailable |
| Title | Amiri, serif (rendered: Amiri (17 glyphs, bundled)) / 28px / 39.2px | Unavailable | HTML 1 line(s), clipped: True. Android line layout unavailable |
| Arabic | Unavailable / — / — | Amiri Regular | Android line layout unavailable |
| Translation | Newsreader, Georgia, "Times New Roman", serif (rendered: Newsreader 16pt (76 glyphs, bundled)) / 16.5px / 25.74px | Newsreader | HTML 2 line(s), clipped: False. Android line layout unavailable |
| Bottom dock | Unavailable / — / — | Unavailable | Android line layout unavailable |
| Ribbon | Arial / 13.3333px / normal | Unavailable | HTML 1 line(s), clipped: False. Android line layout unavailable |

### Surface and token checks

| Token | HTML computed value | Android theme value from source |
|---|---|---|
| `bgBase` | Unavailable | #F6F1E7 |
| `bgGlowCenter` | Unavailable | #FBF8F1 |
| `inkPrimary` | #1A1815 | #1C1915 |
| `inkTranslation` | rgba(26, 24, 21, 0.80) | #4A463E |
| `inkMuted` | rgba(26, 24, 21, 0.52) | #8C8272 |
| `goldPrimary` | #9E7C41 | #9A7635 |

Zero off-palette hex literals in the listed screen source files.
Audit scope: `src/features/quran/IlluminatedStudyReader.tsx`, `src/features/sanctuary/SanctuarySurface.tsx`

