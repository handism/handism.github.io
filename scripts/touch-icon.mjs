import { fromRoot, withBrowser } from './browser.mjs';

// Same hut as public/favicon.svg, standing on the ground color to the edges:
// iOS rounds the corners itself and fills transparency with black.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -10 88 88" width="180" height="180"><path d="M-12-10H76V78H-12Z" fill="#e9ecee"/><path d="M-12 59H76V78H-12Z" fill="#c6cdd1"/><path d="M32 5 61 26V59H3V26Z" fill="#cf1446"/><path d="M32 16 52 30.5V50H12V30.5Z" fill="#fff"/><path d="M35 31H48V50H35Z" fill="#1d2226"/><path d="M25 10.069V59H3V26Z" fill="#97a2a9"/></svg>`;
const output = fromRoot('public/apple-touch-icon.png');
await withBrowser(async (browser) => {
  const page = await browser.newPage({
    viewport: { width: 180, height: 180 },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    `<style>html,body{margin:0}svg{display:block}</style>${svg}`,
  );
  await page.screenshot({ path: output });
  console.log(`Touch icon saved to ${output}`);
});
