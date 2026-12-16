// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import { seoFiles } from './integrations/seo-files';
import { legacyEditionRedirects } from './src/data/legacy-editions';
import { satteri } from '@astrojs/markdown-satteri';
import { siteLinks } from './src/lib/markdown-site-links';
import legacyRedirects from './src/data/legacy-redirects.json' with { type: 'json' };

try {
  process.loadEnvFile();
} catch {}

// https://astro.build/config
export default defineConfig({
  site: 'https://bible.alpha.org',
  outDir: 'build',
  // One address per page: the folder with a trailing slash (see pagePath in src/data/locales.ts).
  trailingSlash: 'always',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'th', 'vi', 'zh'],
    routing: 'manual',
  },
  redirects: { ...legacyRedirects, ...legacyEditionRedirects() },
  integrations: [seoFiles()],
  markdown: { processor: satteri({ mdastPlugins: [siteLinks] }) },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-jakarta-src',
      weights: ['400', '500', '600', '700', '800'],
      subsets: ['latin', 'latin-ext', 'vietnamese'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Oswald',
      cssVariable: '--font-oswald-src',
      weights: ['600', '700'],
      subsets: ['latin', 'latin-ext', 'vietnamese'],
      fallbacks: ['sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Instrument Serif',
      cssVariable: '--font-instrument-src',
      weights: ['400'],
      styles: ['italic'],
      subsets: ['latin', 'latin-ext'],
      fallbacks: ['serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'EB Garamond',
      cssVariable: '--font-garamond-src',
      weights: ['400', '500', '700'],
      styles: ['normal', 'italic'],
      subsets: ['latin', 'latin-ext', 'vietnamese'],
      fallbacks: ['serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'Noto Naskh Arabic',
      cssVariable: '--font-arabic-src',
      weights: ['400', '500', '600', '700'],
      subsets: ['arabic'],
      fallbacks: ['sans-serif'],
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    // .env is mounted by 1Password as a named pipe; every read emits a file event, which would restart the dev server in a loop.
    server: { watch: { ignored: ['**/.env'] } },
  }
});
