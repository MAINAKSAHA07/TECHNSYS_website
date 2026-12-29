// Checks the built site in dist/: broken links and files, headings, titles, descriptions, image alt text.
// Run "npm run build" first, then "npm run check".
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = 'dist', problems = [], titles = new Map();
const files = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const known = new Set(readFileSync('netlify.toml', 'utf8').match(/from = "([^"]+)"/g).map((s) => s.slice(8, -1)));
for (const f of files) {
  const h = readFileSync(join(root, f), 'utf8'), say = (m) => problems.push(`${f}: ${m}`);
  const ids = new Set([...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, raw] of h.matchAll(/(?:href|src|action|poster|data-src)="([^"]*)"/g)) {
    const u = raw.replace(/&#38;|&amp;/g, '&');
    if (u.startsWith('#')) { if (u.length < 2 || !ids.has(u.slice(1))) say(`dead anchor ${u}`); continue; }
    if (/technsys\.com/.test(u) && !/^mailto|^https:\/\/www\.technsys\.com\//.test(u)) { if (!/linkedin/.test(u)) say(`old-site link ${u}`); }
    if (!u.startsWith('/')) { if (!/^(https:|mailto:|tel:)/.test(u)) say(`odd link "${u}"`); continue; }
    const p = decodeURI(u.split(/[?#]/)[0]), t = join(root, p);
    if (!(p.endsWith('/') ? existsSync(join(t, 'index.html')) : existsSync(t))) say(`broken link ${u}${known.has(p) ? ' (redirected)' : ''}`);
  }
  const h1 = (h.match(/<h1[\s>]/g) ?? []).length; if (h1 !== 1) say(`${h1} H1 headings`);
  if (/<img(?![^>]*\balt[=\s>])/.test(h)) say('image without alt');
  const t = h.match(/<title>(.*?)<\/title>/)?.[1]; if (!t) say('no title'); else titles.set(t, [...(titles.get(t) ?? []), f]);
  if (!/name="description" content="[^"]{20,}/.test(h) && !/^(404|search|thank-you)/.test(f)) say('no description');
}
for (const [t, f] of titles) if (f.length > 1) problems.push(`same title "${t}": ${f.join(', ')}`);
console.log(`${files.length} pages checked, ${problems.length} problems`); problems.forEach((p) => console.log(' -', p)); process.exit(problems.length ? 1 : 0);
