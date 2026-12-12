import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://handism.github.io',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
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
