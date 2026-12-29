import { fromRoot, withBrowser } from './browser.mjs';

// Same mark as public/favicon.svg with a wider margin: iOS rounds the corners.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 80 80" width="180" height="180"><path d="M-8-8H72V72H-8Z" fill="#cf1446"/><path d="M12 8H24V24H52V56H12Z" fill="#fff"/><path d="M24 36H40V56H24Z" fill="#1d2226"/></svg>`;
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
