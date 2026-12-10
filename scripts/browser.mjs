// Shared setup for the capture scripts.
import { chromium } from '@playwright/test';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

/** Absolute path of a file in the repository, e.g. fromRoot('public/og.png'). */
export const fromRoot = (path) =>
  fileURLToPath(new URL(`../${path}`, import.meta.url));

/** Runs `use` with a browser: installed Google Chrome locally, bundled Chromium on CI. */
export const withBrowser = async (use) => {
  const browser = await chromium.launch({
    channel: process.env.CI ? undefined : 'chrome',
  });
  try {
    await use(browser);
  } finally {
    await browser.close();
  }
};
