import { readdirSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Real change dates for the sitemap. Pages without one simply have no date.
const dir = new URL('./src/data/pages/', import.meta.url);
const updated = new Map(readdirSync(dir).filter((f) => f.endsWith('.json')).map((f) => { const p = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); return [p.path, p.updated]; }));
for (const p of ['', 'about-us', 'contact-us', 'video']) {
  const date = readFileSync(new URL(`./src/pages/${p || 'index'}.astro`, import.meta.url), 'utf8').match(/updated="([\d-]+)"/)?.[1];
  if (date) updated.set(p ? `/${p}/` : '/', date);
}

export default defineConfig({
  site: 'https://www.technsys.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'always' }, // styles travel with the page, so text shows sooner
  integrations: [
    sitemap({
      filter: (page) => !/\/(search|thank-you)\/$/.test(page),
      serialize: (item) => { const lastmod = updated.get(new URL(item.url).pathname); return lastmod ? { ...item, lastmod } : item; },
    }),
  ],
});
