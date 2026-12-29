// Tagged links for use OUTSIDE the website, so Google Analytics shows which channel brought each enquiry.
//   npm run utm                                              rebuilds marketing/utm-links.csv
//   npm run utm -- /hygiene-station/ linkedin social diwali-2027    prints one link
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const slug = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const link = (path, source, medium, campaign, content) => {
  const u = new URL(path, 'https://www.technsys.com');
  for (const [k, v] of Object.entries({ source, medium, campaign, content })) if (v) u.searchParams.set(`utm_${k}`, slug(v));
  return u.href;
};
const [path, source, medium, campaign, content] = process.argv.slice(2);
const pages = readdirSync('src/data/pages').map((f) => JSON.parse(readFileSync(`src/data/pages/${f}`, 'utf8')));
if (path) {
  if (!source || !medium || !campaign) { console.log('Use: npm run utm -- /page/ source medium campaign [content]'); process.exit(1); }
  if (!['/', '/about-us/', '/contact-us/', '/video/'].includes(path) && !pages.some((p) => p.path === path)) { console.log(`There is no page at ${path}`); process.exit(1); }
  console.log(link(path, source, medium, campaign, content)); process.exit();
}
const rows = [['Where to use it', 'Opens', 'Link']];
const add = (where, p, ...t) => rows.push([where, p, link(p, ...t)]);
add('Google Business Profile: website button', '/', 'google', 'organic', 'business-profile');
add('Google Business Profile: contact or quote link', '/contact-us/', 'google', 'organic', 'business-profile', 'quote');
add('LinkedIn: company page website', '/', 'linkedin', 'social', 'company-page');
add('YouTube: channel link', '/', 'youtube', 'video', 'channel-page');
add('IndiaMART: website link', '/', 'indiamart', 'directory', 'listing');
add('Facebook: page website', '/', 'facebook', 'social', 'company-page');
add('Instagram: bio link', '/products/', 'instagram', 'social', 'bio');
add('WhatsApp Business: profile website', '/', 'whatsapp', 'messaging', 'profile');
add('WhatsApp: sending the product list', '/products/', 'whatsapp', 'messaging', 'product-list');
add('Email signature', '/', 'email-signature', 'email', 'team');
add('Quotation or invoice PDF', '/products/', 'quotation', 'document', 'sales-pdf');
add('Brochure or visiting card QR code', '/products/', 'brochure', 'qr', 'print');
add('Trade show stand QR code', '/products/', 'trade-show', 'qr', 'exhibition');
const videos = JSON.parse(readFileSync('src/data/videos.json', 'utf8'));
for (const [id, v] of Object.entries(videos)) {
  const p = pages.find((x) => x.kind === 'product' && !x.specsUnconfirmed && JSON.stringify(x.blocks).includes(`"${id}"`));
  add(`YouTube description: ${v.title} (youtu.be/${id})`, p?.path ?? '/products/', 'youtube', 'video', 'video-description', id);
}
for (const p of pages.filter((x) => x.kind === 'product').sort((a, b) => a.path.localeCompare(b.path))) add(`LinkedIn post: ${p.h1}`, p.path, 'linkedin', 'social', 'product-post');
mkdirSync('marketing', { recursive: true });
writeFileSync('marketing/utm-links.csv', '\ufeff' + rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\r\n') + '\r\n');
console.log(`${rows.length - 1} links written to marketing/utm-links.csv`);
