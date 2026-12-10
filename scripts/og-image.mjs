import process from 'node:process';
import { fromRoot, withBrowser } from './browser.mjs';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:4321';
const output = fromRoot('public/og.png');
await withBrowser(async (browser) => {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  await page.goto(`${baseUrl}/`);
  await page.evaluate(() => document.fonts.ready);
  await page.locator('.motion-toggle').evaluate((el) => el.remove());
  await page.screenshot({ path: output });
  console.log(`OG image saved to ${output}`);
});
