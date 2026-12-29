// Checks the built site in dist/: broken links and files, headings, titles, descriptions, image alt text.
// Run "npm run build" first, then "npm run check".
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2] ?? 'dist', problems = [], titles = new Map(), descriptions = new Map();
const sitemap = readFileSync(join(root, 'sitemap-0.xml'), 'utf8');
const text = (s) => s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
// Fields each kind of structured data must have.
const need = { Product: ['name', 'image', 'description', 'brand'], VideoObject: ['name', 'thumbnailUrl', 'uploadDate', 'duration'], BlogPosting: ['headline', 'datePublished', 'image', 'author'], BreadcrumbList: ['itemListElement'], FAQPage: ['mainEntity'], ItemList: ['itemListElement'], WebSite: ['name', 'url'] };
const files = readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const known = new Set(readFileSync('netlify.toml', 'utf8').match(/from = "([^"]+)"/g).map((s) => s.slice(8, -1)));
for (const f of files) {
  const h = readFileSync(join(root, f), 'utf8'), say = (m) => problems.push(`${f}: ${m}`);
  const ids = new Set([...h.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, raw] of h.matchAll(/(?:href|src|action|poster|data-src)="([^"]*)"/g)) {
    const u = raw.replace(/&#38;|&amp;/g, '&');
    if (/utm_/.test(u)) say(`UTM tag on a link inside the site: ${u}`);
    if (u.startsWith('#')) { if (u.length < 2 || !ids.has(u.slice(1))) say(`dead anchor ${u}`); continue; }
    if (/technsys\.com/.test(u) && !/^mailto|^https:\/\/www\.technsys\.com\//.test(u)) { if (!/linkedin/.test(u)) say(`old-site link ${u}`); }
    if (!u.startsWith('/')) { if (!/^(https:|mailto:|tel:)/.test(u)) say(`odd link "${u}"`); continue; }
    const p = decodeURI(u.split(/[?#]/)[0]), t = join(root, p);
    if (!(p.endsWith('/') ? existsSync(join(t, 'index.html')) : existsSync(t))) say(`broken link ${u}${known.has(p) ? ' (redirected)' : ''}`);
  }
  const h1 = (h.match(/<h1[\s>]/g) ?? []).length; if (h1 !== 1) say(`${h1} H1 headings`);
  if (/<img(?![^>]*\balt[=\s>])/.test(h)) say('image without alt');
  const t = h.match(/<title>(.*?)<\/title>/)?.[1]; if (!t) say('no title'); else titles.set(t, [...(titles.get(t) ?? []), f]);
  const d = h.match(/name="description" content="([^"]*)"/)?.[1].replace(/&#?\w+;/g, '.'); if (d) descriptions.set(d, [...(descriptions.get(d) ?? []), f]);
  if (d?.length > 165) say(`description is ${d.length} characters and will be cut off`);
  if (t && t.replace(/&#?\w+;/g, '.').length > 65) say(`title is ${t.length} characters and will be cut off`);
  const page = '/' + f.replace(/index\.html$/, ''), hidden = /^(404|search|thank-you)/.test(f);
  if (!hidden && !h.includes(`rel="canonical" href="https://www.technsys.com${page}"`)) say('wrong canonical address');
  if (hidden === sitemap.includes(`<loc>https://www.technsys.com${page}</loc>`)) say(hidden ? 'should not be in the sitemap' : 'missing from the sitemap');
  const levels = [...h.replace(/<(header|footer|nav)[\s\S]*?<\/\1>/g, '').matchAll(/<h([1-6])[\s>]/g)].map((m) => +m[1]);
  const jump = levels.findIndex((l, i) => i && l > levels[i - 1] + 1); if (jump > 0) say(`heading jumps from H${levels[jump - 1]} to H${levels[jump]}`);
  const visible = text(h);
  for (const [, raw] of h.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let data; try { data = JSON.parse(raw); } catch { say('structured data is not valid JSON'); continue; }
    for (const node of data['@graph'] ?? [data]) {
      for (const k of need[node['@type']] ?? []) if (!node[k]?.length && typeof node[k] !== 'object') say(`${node['@type']} has no ${k}`);
      for (const q of node['@type'] === 'FAQPage' ? node.mainEntity : []) if (!visible.includes(q.name) || !visible.includes(q.acceptedAnswer.text)) say(`answer not shown on the page: ${q.name}`);
      for (const u of [node.image ?? [], node.logo ?? []].flat()) if (!existsSync(join(root, decodeURI(new URL(u).pathname)))) say(`structured data image missing: ${u}`);
    }
  }
  if (!/name="description" content="[^"]{20,}/.test(h) && !/^(404|search|thank-you)/.test(f)) say('no description');
}
for (const [t, f] of titles) if (f.length > 1) problems.push(`same title "${t}": ${f.join(', ')}`);
for (const [d, f] of descriptions) if (f.length > 1) problems.push(`same description: ${f.join(', ')}`);
console.log(`${files.length} pages checked, ${problems.length} problems`); problems.forEach((p) => console.log(' -', p)); process.exit(problems.length ? 1 : 0);
