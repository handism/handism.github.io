import process from 'node:process';
import { fromRoot, withBrowser } from './browser.mjs';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const output = fromRoot('public/og.png');
await withBrowser(async (browser) => {
  const page = await browser.newPage({
    // The whole hero fits in 1360x714, which is scaled down to 1200x630.
    viewport: { width: 1360, height: 714 },
    deviceScaleFactor: 1200 / 1360,
    reducedMotion: 'reduce',
  });
  await page.goto(`${baseUrl}/`);
  await page.evaluate(() => document.fonts.ready);
  // Leave out what only makes sense on the page itself.
  await page.addStyleTag({
    content:
      '.site-header, .say .button, .move, #guide, .hut-note { display: none } main > .top { padding-top: 14px }',
  });
  await page.screenshot({ path: output });
  console.log(`OG image saved to ${output}`);
});
