const fs = require('node:fs');

async function captureReference(page, screen, file, elements, tokenNames, chrome) {
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const records = await screen.evaluate((root, { elements, tokenNames }) => {
    const frame = root.getBoundingClientRect();
    const entries = Object.entries(elements).map(([role, { selector, android }]) => {
      const node = root.querySelector(selector);
      if (!node || !node.getClientRects().length || getComputedStyle(node).visibility === 'hidden') return [role, { android }];
      const box = node.getBoundingClientRect();
      const computed = getComputedStyle(node);
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = new Set(Array.from(range.getClientRects(), rect => Math.round(rect.top)));
      return [role, {
        android, box: [box.left - frame.left, box.top - frame.top, box.right - frame.left, box.bottom - frame.top],
        typography: { family: computed.fontFamily, size: computed.fontSize, leading: computed.lineHeight,
          lines: lines.size, clipped: node.scrollWidth > node.clientWidth + 1 || node.scrollHeight > node.clientHeight + 1 },
      }];
    });
    const style = getComputedStyle(root);
    return {
      elements: Object.fromEntries(entries),
      tokens: Object.fromEntries(Object.entries(tokenNames).map(([name, css]) => [name, style.getPropertyValue(css).trim()])),
    };
  }, { elements, tokenNames });

  const client = await page.context().newCDPSession(page);
  try {
    await client.send('DOM.enable');
    await client.send('CSS.enable');
    const { root } = await client.send('DOM.getDocument');
    for (const [role, info] of Object.entries(records.elements)) {
      if (!info.typography) continue;
      const { nodeId } = await client.send('DOM.querySelector', { nodeId: root.nodeId, selector: elements[role].selector });
      const { fonts } = await client.send('CSS.getPlatformFontsForNode', { nodeId });
      info.typography.resolved = fonts.map(font =>
        `${font.familyName} (${font.glyphCount} glyphs, ${font.isCustomFont ? 'bundled' : 'system'})`).join(', ');
    }
  } finally {
    await client.detach();
  }

  const { x, y, width, height } = await screen.boundingBox();
  await page.screenshot({ path: file, clip: { x: Math.round(x), y: Math.round(y), width, height }, animations: 'disabled' });
  fs.writeFileSync(file.replace(/\.png$/, '.json'), JSON.stringify({ ...records, chrome }, null, 2));
}

module.exports = { captureReference };
