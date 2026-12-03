// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import { seoFiles } from './integrations/seo-files';
import legacyRedirects from './src/data/legacy-redirects.json' with { type: 'json' };

// https://astro.build/config
export default defineConfig({
  site: 'https://bible.alpha.org',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'th', 'vi', 'zh'],
    // Locale pages live in src/pages/[locale], including English.
    routing: 'manual',
  },
  // Old site URLs whose address changed (FAQ slugs, a legal page, stray CMS block pages).
  // The site is served from a storage bucket, so these are written as redirect pages.
  redirects: legacyRedirects,
  integrations: [seoFiles()],
  // Google Fonts, downloaded at build time and served from the site (no render-blocking
  // request to another domain), with size-matched fallbacks so text doesn't jump on swap.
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
  ],
  vite: {
    plugins: [tailwindcss()]
  }
});
