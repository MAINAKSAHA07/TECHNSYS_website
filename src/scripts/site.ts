const $$ = <T extends Element>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const $ = <T extends Element>(s: string, r: ParentNode = document) => r.querySelector<T>(s);

// Menus: the product menu opens on hover with a mouse, and on press with touch or keyboard
const burger = $<HTMLButtonElement>('.burger')!, navEl = $<HTMLElement>('#nav')!;
const setNav = (o: boolean) => { navEl.classList.toggle('open', o); burger.setAttribute('aria-expanded', String(o)); document.documentElement.classList.toggle('nav-open', o); };
burger.addEventListener('click', () => setNav(!navEl.classList.contains('open')));
const setSub = (b: HTMLElement, o: boolean) => { b.parentElement!.classList.toggle('open', o); b.setAttribute('aria-expanded', String(o)); };
$$<HTMLButtonElement>('.sub-btn').forEach((b) => b.addEventListener('click', () => setSub(b, !b.parentElement!.classList.contains('open'))));
const top = $<HTMLElement>('.nav > ul > .has')!, topBtn = $<HTMLElement>(':scope > .sub-btn', top)!;
let wait = 0;
const wide = () => matchMedia('(min-width: 1100px)').matches;
top.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && wide()) { clearTimeout(wait); wait = window.setTimeout(() => setSub(topBtn, true), 60); } });
top.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && wide()) { clearTimeout(wait); wait = window.setTimeout(() => setSub(topBtn, false), 180); } });
document.addEventListener('click', (e) => { if (wide() && !top.contains(e.target as Node)) setSub(topBtn, false); });
document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return;
  if (top.classList.contains('open') && wide()) { if (top.contains(document.activeElement)) topBtn.focus(); setSub(topBtn, false); }
  if (navEl.classList.contains('open')) { setNav(false); burger.focus(); } });

// Videos: load the YouTube player only when someone clicks
$$<HTMLElement>('[data-video]').forEach((v) => $('a', v)!.addEventListener('click', (e) => {
  e.preventDefault();
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.video}?autoplay=1`;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
  f.title = v.dataset.title ?? 'Video'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  v.replaceChildren(f);
}));

// Photo galleries
$$<HTMLElement>('[data-gallery]').forEach((g) => {
  const t = $<HTMLElement>('.gallery-track', g)!;
  const go = (d: number) => { const n = t.children.length, i = Math.round(t.scrollLeft / t.clientWidth);
    t.scrollTo({ left: ((i + d + n) % n) * t.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  const n = $('[data-count]', g);
  if (n) t.addEventListener('scroll', () => { n.textContent = `${Math.round(t.scrollLeft / t.clientWidth) + 1} of ${t.children.length}`; }, { passive: true });
  $('.gallery-prev', g)?.addEventListener('click', () => go(-1)); $('.gallery-next', g)?.addEventListener('click', () => go(1));
});

// Background clip: only fetched when it comes into view
const io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target as HTMLVideoElement;
  if (e.isIntersecting) { if (!v.src) v.src = v.dataset.src!; v.play().catch(() => {}); } else v.pause(); }));
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $$<HTMLVideoElement>('video[data-src]').forEach((v) => io.observe(v));

// Forms: outside the live site nothing is ever sent
$$<HTMLFormElement>('form[data-test-mode]').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault(); const n = $<HTMLElement>('.form-note', f)!; n.hidden = false; n.textContent = 'Test site: the form works, but nothing was sent.';
}));

// Languages: Google Translate is loaded only after someone picks a language
const panel = $<HTMLElement>('.lang-panel')!, lb = $<HTMLButtonElement>('.lang-btn')!;
const toggle = (o: boolean) => { panel.hidden = !o; lb.setAttribute('aria-expanded', String(o)); if (o) $('input', panel)?.focus(); };
lb.addEventListener('click', () => toggle(panel.hidden));
document.addEventListener('click', (e) => { if (!(e.target as Element).closest('.lang')) toggle(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); lb.focus(); } });
$<HTMLInputElement>('input', panel)!.addEventListener('input', (e) => { const q = (e.target as HTMLInputElement).value.trim().toLowerCase();
  $$<HTMLElement>('[data-lang]', panel).forEach((b) => { b.parentElement!.hidden = !b.dataset.find!.includes(q); }); });
const setCookie = (v: string | null) => { const age = v ? '' : ';max-age=0', c = `googtrans=${v ?? ''};path=/${age}`;
  document.cookie = c; const h = location.hostname.replace(/^www\./, ''); if (h.includes('.')) document.cookie = `${c};domain=.${h}`; };
const current = document.cookie.match(/googtrans=\/en\/([\w-]+)/)?.[1];
if (current) {
  const b = $<HTMLElement>(`[data-lang="${CSS.escape(current)}"]`); if (b) $('[data-lang-current]')!.textContent = b.firstChild!.textContent;
  const h = document.createElement('div'); h.id = 'gt'; h.hidden = true; document.body.append(h);
  (window as any).gtInit = () => new (window as any).google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'gt');
  const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit'; document.head.append(s);
}
$$<HTMLElement>('[data-lang]', panel).forEach((b) => b.addEventListener('click', () => {
  setCookie(null); if (b.dataset.lang !== 'en') setCookie(`/en/${b.dataset.lang}`); location.reload();
}));
export {};
