// Tells Bing and other IndexNow search engines about every page in the sitemap.
// Run "npm run announce" after launch, and again after big changes. Google does not use IndexNow.
const key = 'd05f3eef5e29d4c9fc4ec997fce1927a', site = 'https://www.technsys.com';
const file = await fetch(`${site}/${key}.txt`).then((r) => r.ok ? r.text() : '').catch(() => '');
if (file.trim() !== key) { console.log('Stopped: the new site is not live at www.technsys.com yet, so nothing was sent.'); process.exit(1); }
const xml = await fetch(`${site}/sitemap-0.xml`).then((r) => r.text());
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'www.technsys.com', key, urlList }) });
console.log(`${urlList.length} pages sent, answer ${res.status}${res.ok ? ' (accepted)' : ''}`);
