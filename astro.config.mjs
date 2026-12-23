import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// Every character that appears in the source files, plus printable ASCII. All
// page text is written in src, so the fonts only need these characters.
const usedGlyphs = () => {
  const src = fileURLToPath(new URL('./src', import.meta.url));
  const ascii = String.fromCharCode(
    ...Array.from({ length: 95 }, (_, i) => i + 32),
  );
  const text = readdirSync(src, { recursive: true })
    .filter((file) => /\.(astro|ts|css)$/.test(file))
    .map((file) => readFileSync(join(src, file), 'utf8'))
    .join('');
  return [...new Set(ascii + text)]
    .filter((char) => !/\p{C}/u.test(char))
    .sort();
};

export default defineConfig({
  site: 'https://handism.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  integrations: [
    // The 404 page is noindex, so keep it out of the sitemap.
    sitemap({ filter: (page) => !page.endsWith('/404/') }),
  ],
  // Downloaded from Google Fonts at build time and served from this site.
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'LINE Seed JP',
      cssVariable: '--font-line-seed',
      weights: [400, 700, 800],
      styles: ['normal'],
      subsets: ['japanese', 'latin'],
      fallbacks: ['sans-serif'],
      options: { experimental: { glyphs: usedGlyphs() } },
    },
  ],
});
