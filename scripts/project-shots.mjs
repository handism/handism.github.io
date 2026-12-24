// Capture screenshots of the public demos for the project cards and dialogs.
// Saved to src/assets/projects/<project id>.png; Astro converts them to WebP at build time.
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fromRoot, withBrowser } from './browser.mjs';

const outDir = fromRoot('src/assets/projects');
const demos = [
  {
    id: 'sauna-simulator',
    url: 'https://handism.github.io/sauna-simulator/',
  },
  { id: 'sauna-itta', url: 'https://handism.github.io/sauna-itta/' },
  { id: 'ouchi-sauna', url: 'https://handism.github.io/ouchi-sauna/' },
];

await mkdir(outDir, { recursive: true });
await withBrowser(async (browser) => {
  for (const demo of demos) {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1,
    });
    await page.goto(demo.url, { waitUntil: 'networkidle', timeout: 60_000 });
    // Let map tiles and entrance animations settle.
    await page.waitForTimeout(4000);
    await page.screenshot({ path: join(outDir, `${demo.id}.png`) });
    await page.close();
    console.log(`Saved ${demo.id}.png`);
  }
});
