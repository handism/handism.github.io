import { chromium } from '@playwright/test';

// Same mark as public/favicon.svg, but full-bleed and without the outer
// rounded frame: iOS rounds the corners itself and fills transparency with black.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="180" height="180"><rect width="64" height="64" fill="#ff6a3d"/><path d="M19 15v34h8V35h10v14h8V15h-8v13H27V15z" fill="#fff5e6" stroke="#2e1b12" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const output = new URL('../public/apple-touch-icon.png', import.meta.url);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    viewport: { width: 180, height: 180 },
    deviceScaleFactor: 1,
  });
  await page.setContent(
    `<style>html,body{margin:0}svg{display:block}</style>${svg}`,
  );
  await page.screenshot({ path: output.pathname });
  console.log(`Touch icon saved to ${output.pathname}`);
} finally {
  await browser.close();
}
