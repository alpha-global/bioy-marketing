// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ar', 'de', 'es', 'fr', 'hi', 'id', 'it', 'th', 'vi', 'zh'],
    // Locale pages live in src/pages/[locale], including English.
    routing: 'manual',
  },
  vite: {
    plugins: [tailwindcss()]
  }
});