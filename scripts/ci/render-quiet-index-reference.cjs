// Render the locked HTML with the same bundled fonts used for owner review.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const reference = 'docs/design/references/barakah_quiet_surah_index_elevated_tactile_edition.html';
const output = 'quiet-index-evidence/reference';
const fonts = [
  ['DM Sans', 'DMSans', 'normal', '100 1000'],
  ['Newsreader', 'Newsreader', 'normal', '200 800'],
  ['Newsreader', 'Newsreader-Italic', 'italic', '200 800'],
  ['Amiri', 'Amiri-Regular', 'normal', '400'],
  ['Amiri', 'Amiri-Bold', 'normal', '700'],
  ['Amiri', 'Amiri-Italic', 'italic', '400'],
];
const fontCSS = fonts.map(([name, file, style, weight]) => {
  const folder = file === 'Amiri-Regular' ? 'modules/barakah-quran-text/android/src/main/assets/barakah-quran' : 'assets/fonts';
  const source = fs.readFileSync(path.join(folder, file + '.ttf')).toString('base64');
  return `@font-face {font-family:"${name}";font-style:${style};font-weight:${weight};src:url(data:font/ttf;base64,${source}) format("truetype");font-display:block}`;
}).join('\n');

async function renderReader(page) {
  const source = fs.readFileSync('docs/design/references/barakah_quran_reader_illuminated_light_editorial_expand.html', 'utf8')
    .replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, '')
    .replace('</head>', `<style>${fontCSS}
      .device-frame { width: 390px; height: 844px; }
      .device-screen { --font-arabic: 'Amiri', serif; }
    </style></head>`);
  const screen = page.locator('.device-screen');
  async function capture(name) {
    await page.mouse.move(8, 8);
    await screen.screenshot({ path: `${output}/${name}.png`, scale: 'device', animations: 'disabled' });
  }
  for (const [theme, selector] of [['dark', 'night'], ['light', 'day']]) {
    await page.setContent(source, { waitUntil: 'load' });
    const { width, height } = await screen.boundingBox();
    assert.deepEqual([width, height], [372, 826]);
    await page.locator(`#dockThemeBtns [data-theme=${selector}]`).click();
    await page.locator('#dockModeBtns [data-mode=trans]').click();
    await page.evaluate(async () => { await document.fonts.ready; });
    await capture(`reader-${theme}`);
    await page.locator('#silkRibbonBtn').click();
    await page.locator('#bookmarkToast').evaluate(toast => { toast.style.visibility = 'hidden'; });
    await capture(`reader-${theme}-saved`);
    await screen.locator('.ayah-slide[data-ayah="0"] [data-expand=trans]').click();
    await capture(`reader-${theme}-translation`);
    await page.locator('#closeEditorialBtn').click();
    await page.locator('#dockModeBtns [data-mode=tafsir]').click();
    await screen.locator('.ayah-slide[data-ayah="0"] [data-expand=tafsir]').click();
    await capture(`reader-${theme}-tafsir`);
  }
}

async function renderUnifiedReader(page) {
  const source = fs.readFileSync('docs/design/references/barakah_unified_quran_reader_pure_mushaf_illuminated_study.html', 'utf8')
    .replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, '')
    .replace('</head>', `<style>${fontCSS}
      .device-frame { width: 390px; height: 844px; }
      .device-screen { --font-arabic: 'Amiri', serif; }
      .capture-immersive :is(.chrome-top,.chrome-bottom,.silk-ribbon-btn,.status-bar) {
        visibility: hidden;
      }
    </style></head>`);
  for (const [theme, selector] of [['dark', 'night'], ['light', 'day']]) {
    await page.setContent(source, { waitUntil: 'load' });
    const screen = page.locator('.device-screen');
    const { width, height } = await screen.boundingBox();
    assert.deepEqual([width, height], [372, 826]);
    await page.locator(`#dockThemeBtns [data-theme=${selector}]`).click();
    await page.evaluate(async () => { await document.fonts.ready; });
    for (const [name, mode] of [['mushaf', 'mushaf'], ['study', 'study']]) {
      await page.locator(`#dockReaderBtns [data-reader=${mode}]`).click();
      await screen.evaluate(root => { root.classList.remove('capture-immersive'); });
      await page.mouse.move(8, 8);
      await screen.screenshot({ path: `${output}/${name}-${theme}.png`, scale: 'device', animations: 'disabled' });
      await screen.evaluate(root => { root.classList.add('capture-immersive'); });
      await screen.screenshot({ path: `${output}/${name}-${theme}-immersive.png`, scale: 'device', animations: 'disabled' });
    }
  }
}

async function run() {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.REFERENCE_CHROMIUM,
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 3 });
    await page.route('https://**/*', route => route.abort());
    const source = fs.readFileSync(reference, 'utf8')
      .replace(/<link\b[^>]*https:\/\/fonts\.(?:googleapis|gstatic)\.com[^>]*>/g, '')
      .replace('</head>', `<style>${fontCSS}</style></head>`);
    await page.setContent(source, { waitUntil: 'load' });
    const screen = page.locator('.device-screen');
    const { width, height } = await screen.boundingBox();
    assert.deepEqual([width, height], [372, 826]);
    const client = await page.context().newCDPSession(page);
    await client.send('DOM.enable');
    await client.send('CSS.enable');
    for (const [theme, selector] of [['dark', 'night'], ['light', 'day']]) {
      await page.locator(`#dockThemeBtns [data-theme=${selector}]`).click();
      await page.locator('[data-view=surah]').click();
      await page.evaluate(async () => { await document.fonts.ready; });
      const { root } = await client.send('DOM.getDocument');
      for (const [selector, family] of [
        ['.page-title', 'Newsreader'], ['.resume-target', 'DM Sans'], ['.toc-arabic', 'Amiri'],
      ]) {
        const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector });
        const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId });
        assert(fonts.some(font => font.isCustomFont && font.familyName.startsWith(family)), JSON.stringify(fonts));
      }
      await page.mouse.move(8, 8);
      await page.waitForTimeout(600);
      await screen.screenshot({ path: `${output}/${theme}.png`, scale: 'device' });
      const boxes = await screen.evaluate(root => {
        const o = root.getBoundingClientRect();
        return Object.fromEntries(Object.entries({
          'Quran': '.page-title', 'Search Surahs': '.search-input',
          'Continue Al-Mulk, ayah 14': '.resume-line', 'Surah': '.mode-tab.active',
          'Al-Fatihah': '#listScroll .toc-row[data-num="1"]',
        }).map(([label, selector]) => {
          const b = root.querySelector(selector).getBoundingClientRect();
          return [label, [b.left - o.left, b.top - o.top, b.right - o.left, b.bottom - o.top]];
        }));
      });
      fs.writeFileSync(`${output}/${theme}.json`, JSON.stringify({ browser: browser.version(), boxes }, null, 2));
      await page.locator('[data-view=saved]').click();
      await page.mouse.move(8, 8);
      await page.waitForTimeout(600);
      await screen.screenshot({ path: `${output}/${theme}-saved.png`, scale: 'device' });
    }
    await renderReader(page);
    await renderUnifiedReader(page);
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
