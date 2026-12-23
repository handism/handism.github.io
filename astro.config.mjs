import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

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
    },
  ],
});
