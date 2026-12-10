// Capture screenshots of the public demos for the project cards and dialogs.
// Saved to src/assets/projects/<project id>.png; Astro converts them to WebP at build time.
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const outDir = new URL('../src/assets/projects/', import.meta.url);
const demos = [
  {
    id: 'sauna-simulator',
    url: 'https://handism.github.io/sauna-simulator/',
  },
  { id: 'sauna-itta', url: 'https://handism.github.io/sauna-itta/' },
];

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.CI ? undefined : 'chrome',
});
try {
  for (const demo of demos) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1,
    });
    await page.goto(demo.url, { waitUntil: 'networkidle', timeout: 60_000 });
    // Let map tiles and entrance animations settle.
    await page.waitForTimeout(4000);
    await page.screenshot({
      path: fileURLToPath(new URL(`${demo.id}.png`, outDir)),
    });
    await page.close();
    console.log(`Saved ${demo.id}.png`);
  }
} finally {
  await browser.close();
}
