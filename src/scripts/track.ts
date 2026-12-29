// Where visitors come from (UTM tags and referrers), and which contact buttons they use.
// Kept in this browser tab only. No names, emails or phone numbers go to analytics.
const TAGS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'] as const;
type Visit = Partial<Record<(typeof TAGS)[number], string>> & { landing: string; referrer: string };
const KEY = 'technsys-visit';
const REFERRERS: [RegExp, string, string][] = [
  [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, 'chatgpt', 'ai'], [/(^|\.)perplexity\.ai$/, 'perplexity', 'ai'], [/(^|\.)claude\.ai$/, 'claude', 'ai'],
  [/(^|\.)gemini\.google\.com$/, 'gemini', 'ai'], [/(^|\.)copilot\.microsoft\.com$/, 'copilot', 'ai'],
  [/(^|\.)google\.[a-z.]+$/, 'google', 'organic'], [/(^|\.)bing\.com$/, 'bing', 'organic'], [/(^|\.)duckduckgo\.com$/, 'duckduckgo', 'organic'],
  [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'linkedin', 'social'], [/(^|\.)(youtube\.com|youtu\.be)$/, 'youtube', 'video'],
  [/(^|\.)(facebook\.com|instagram\.com|x\.com|t\.co)$/, 'social', 'social'], [/(^|\.)indiamart\.com$/, 'indiamart', 'directory'],
];
const read = (): Visit | null => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? 'null'); } catch { return null; } };

function visit(): Visit {
  const q = new URLSearchParams(location.search), saved = read();
  const tagged = TAGS.some((t) => q.get(t));
  if (saved && !tagged) return saved;
  let host = ''; try { host = document.referrer ? new URL(document.referrer).hostname : ''; } catch {}
  if (host === location.hostname) host = '';
  const v: Visit = { landing: location.pathname, referrer: host };
  if (tagged) for (const t of TAGS) { const x = q.get(t); if (x) v[t] = x.trim().slice(0, 100); }
  if (v.gclid && !v.utm_source) { v.utm_source = 'google'; v.utm_medium = 'cpc'; }
  if (!v.utm_source) {
    const known = REFERRERS.find(([r]) => r.test(host));
    v.utm_source = known?.[1] ?? (host || 'direct'); v.utm_medium = known?.[2] ?? (host ? 'referral' : 'none');
  }
  try { sessionStorage.setItem(KEY, JSON.stringify(v)); } catch {}
  return v;
}
const v = visit();
const product = document.querySelector<HTMLElement>('[data-product]')?.dataset.product ?? '';
const send = (event: string, extra: object) => (window as any).gtag?.('event', event, {
  ...extra, page_path: location.pathname, product_name: product || undefined, lead_source: v.utm_source, lead_medium: v.utm_medium, lead_campaign: v.utm_campaign, landing_page: v.landing });

// Calls, WhatsApp and email. WhatsApp opens with the product name already typed.
document.addEventListener('click', (e) => {
  const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href]'); if (!a) return;
  const method = a.protocol === 'tel:' ? 'phone' : a.protocol === 'mailto:' ? 'email' : /(^|\.)whatsapp\.com$/.test(a.hostname) ? 'whatsapp' : '';
  if (!method) return;
  if (method === 'whatsapp' && product) { const u = new URL(a.href); u.searchParams.set('text', `Hi, I would like to know more about: ${product}`); a.href = u.href; }
  send('contact_click', { method });
}, true);

// Enquiry forms carry the source with them, so it arrives in the enquiry email.
document.querySelectorAll<HTMLFormElement>('form.quote').forEach((f) => f.addEventListener('submit', () => {
  const set = (n: string, x = '') => { const i = f.elements.namedItem(n) as HTMLInputElement | null; if (i) i.value = x; };
  for (const t of TAGS) set(t, v[t]);
  set('landing-page', v.landing); set('referrer', v.referrer); set('enquiry-page', location.pathname);
  send('generate_lead', { method: 'form', form_name: f.getAttribute('name') });
}));
