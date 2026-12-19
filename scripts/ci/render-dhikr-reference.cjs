const { chromium } = require('playwright');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const { captureReference } = require('./visual-reference.cjs');

const fontFiles = [
  ['DM Sans', 'assets/fonts/DMSans.ttf', 'normal', '100 1000'],
  ['Newsreader', 'assets/fonts/Newsreader.ttf', 'normal', '200 800'],
  ['Newsreader', 'assets/fonts/Newsreader-Italic.ttf', 'italic', '200 800'],
  ['Amiri', 'modules/barakah-quran-text/android/src/main/assets/barakah-quran/Amiri-Regular.ttf', 'normal', '400'],
  ['Amiri', 'assets/fonts/Amiri-Bold.ttf', 'normal', '700'],
];
const css = fontFiles.map(([family, file, style, weight]) =>
  `@font-face{font-family:"${family}";font-style:${style};font-weight:${weight};src:url(data:font/ttf;base64,${fs.readFileSync(file).toString('base64')});font-display:block}`
).join('\n');
const html = fs.readFileSync('docs/design/references/barakah_dhikr_adhkar_visual_anchor_comparison.html', 'utf8')
  .replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, '')
  .replace("bookmarkedIds: new Set(['subhan_azim', 'long_dua'])", "bookmarkedIds: new Set()")
  .replace('</head>', `<style>${css}.device-frame { width:390px; height:844px } .canvas-toast { visibility: hidden }</style></head>`);
(async () => {
  fs.mkdirSync(path.join('dhikr-visual', 'reference'), { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.REFERENCE_CHROMIUM, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1050 }, deviceScaleFactor: 3, reducedMotion: 'reduce' });
    await page.route('https://**/*', route => route.abort());
    const screen = page.locator('#deviceScreen');
    const take = async (name, theme) => {
      await page.mouse.move(5, 5);
      await page.evaluate(async () => { await document.fonts.ready; });
      const element = (selector, ...android) => ({ selector, android });
      const dock = element('.canvas-dock', '^Contents$', '^Count recitation:', '^Options$');
      const elements = name === 'index' || name === 'saved' ? {
        Header: element('.editorial-header', '^Dhikr$', '^Search adhkar and duas$', '^Saved$'),
        Title: element('.page-title', '^Dhikr$'),
        Search: element('.search-input', '^Search adhkar and duas$'),
        'First row': element('.index-row .row-title', '^All praise is due to Allah alone|^(Morning|Evening) Adhkar,'),
        'Bottom dock': element('.bottom-nav', '^Home$', '^More$'),
      } : name === 'source' ? {
        Header: element('.ed-top', '^← Back$', '^Virtue & Context$'),
        Title: element('.ed-top > :nth-child(2)', '^Virtue & Context$'),
        Arabic: element('#edArabic'),
        Translation: element('#edReflection'),
        Attribution: element('#edSource', 'Abu Dawud|Sahih Muslim'),
      } : {
        Header: element('.canvas-top', '^← (Morning Adhkar|Evening Adhkar|Free Tasbih)$', '^1 / '),
        Title: element('#canvasCollectionTitle', '^← (Morning Adhkar|Evening Adhkar|Free Tasbih)$'),
        Arabic: element('#dhikrArabic', '^[\u0600-\u06ff]'),
        Translation: element('#dhikrTranslation', '^All praise is due to Allah alone'),
        Counter: element('#counterPill', '^Count recitation:'),
        'Bottom dock': name === 'free' ? element('.canvas-dock', '^Cycle text layers$', '^Count recitation:', '^Options$') : dock,
        Ribbon: element('#silkRibbonBtn', '^Bookmark$'),
      };
      await captureReference(page, screen, path.join('dhikr-visual', 'reference', `dhikr-${name}-${theme}.png`),
        elements, { bgBase: '--bg', bgGlowCenter: '--surface', inkPrimary: '--ink',
          inkTranslation: '--ink-soft', inkMuted: '--muted', goldPrimary: '--gold' },
        [name === 'source' ? 0 : 54, 0]);
    };
    for (const [theme, token] of [['dark', 'obsidian'], ['light', 'parchment']]) {
      await page.setContent(html);
      const { width, height } = await screen.boundingBox();
      assert.deepEqual([width, height], [372, 826]);
      await page.locator(`#dockThemeBtns [data-theme="${token}"]`).click();
      await page.locator('#counterPill').click();
      await page.locator('#canvasBackBtn').click();
      await take('index', theme);
      const androidDump = path.join('dhikr-visual', 'emulator', `dhikr-reader-${theme}.xml`);
      const morning = fs.existsSync(androidDump) && fs.readFileSync(androidDump, 'utf8').includes('← Morning Adhkar');
      await page.locator(morning ? '[data-col=morning]' : '#timeOpener').click();
      await page.locator('.quick-pill-btn[data-anchor=perimeter]').click();
      await take('reader', theme);
      await page.locator('#tactilePaper').click({ position: { x: 100, y: 100 } });
      await take('counted', theme);
      await page.locator('#expandVirtueBtn').click();
      await take('source', theme);
      await page.locator('#closeEditorialBtn').click();
      await page.locator('#silkRibbonBtn').click();
      await page.locator('#canvasBackBtn').click();
      await page.locator('[data-tab=saved]').click();
      await take('saved', theme);
      await page.locator('[data-tab=daily]').click();
      await page.locator('[data-col=free_tasbih]').click();
      await page.locator('.quick-pill-btn[data-anchor=thread]').click();
      await page.locator('#tasbihTargetBtn').click();
      await page.locator('#tasbihTargetBtn').click();
      await page.locator('#tactilePaper').click({ position: { x: 100, y: 100 } });
      await take('free', theme);
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
