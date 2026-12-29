import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.technsys.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({ filter: (page) => !/\/(search|thank-you)\/$/.test(page) }),
  ],
});
