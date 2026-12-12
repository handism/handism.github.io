import { fromRoot, withBrowser } from './browser.mjs';

// Same steaming "h" mark as public/favicon.svg, but full-bleed and without the
// outer frame and shadow: iOS rounds the corners itself and fills transparency
// with black. The viewBox is widened and shifted to center the mark with margin.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4.5 -7 72 72" width="180" height="180"><rect x="-4.5" y="-7" width="72" height="72" fill="#ff6a3d"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M18 14v32M18 46V35a9 9 0 0 1 18 0v11" stroke="#2e1b12" stroke-width="13"/><path d="M18 14v32M18 46V35a9 9 0 0 1 18 0v11" stroke="#fff5e6" stroke-width="7.5"/><path d="M40 23c-2.4-2.1-2.4-4.2 0-6.3s2.4-4.2 0-6.3M48 26c-2.4-2.1-2.4-4.2 0-6.3s2.4-4.2 0-6.3" stroke="#2e1b12" stroke-width="7"/><path d="M40 23c-2.4-2.1-2.4-4.2 0-6.3s2.4-4.2 0-6.3M48 26c-2.4-2.1-2.4-4.2 0-6.3s2.4-4.2 0-6.3" stroke="#fff5e6" stroke-width="3"/></g></svg>`;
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
