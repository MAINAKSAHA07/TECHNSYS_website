export type Image = { src: string; alt: string; cap?: string };
export type Block =
  | { t: 'heading'; l: string; text: string }
  | { t: 'html'; html: string }
  | ({ t: 'image' } & Image)
  | { t: 'gallery'; images: Image[] }
  | { t: 'video'; id: string }
  | { t: 'button'; text: string; href: string }
  | { t: 'list'; items: { text: string; href?: string }[] }
  | { t: 'crumbs'; items: { text: string; href?: string }[] }
  | { t: 'row'; bg?: string; cols: { w: number; bg?: string; box?: boolean; items: Block[] }[] };
export type Page = {
  path: string; kind: 'product' | 'category' | 'india' | 'location' | 'post';
  title: string; description: string; h1: string; blocks: Block[];
  crumbs?: { text: string; href?: string }[]; date?: string; related?: string[];
  /** Questions shown on the page. Keep answers to facts the page can back up. */
  faq?: Faq[];
  /** Comparison table. Each row starts with a product and its page. */
  compare?: Compare;
  /** Main product pages for an article or location page. */
  products?: string[];
  /** The specification table looks copied from another product, so it is left out of search data. */
  specsUnconfirmed?: boolean;
  /** Last real change, YYYY-MM-DD. Used in the sitemap. */
  updated?: string;
};
export type Compare = { title: string; cols: string[]; rows: { href?: string; cells: string[] }[] };
export type Faq = { q: string; a: string };

const files = import.meta.glob<{ default: Page }>('../data/pages/*.json', { eager: true });
export const pages = Object.values(files).map((f) => f.default);
export const byPath = new Map(pages.map((p) => [p.path, p]));
export const posts = pages.filter((p) => p.kind === 'post')
  .sort((a, b) => (b.date! + b.path).localeCompare(a.date! + a.path));

export function firstImage(blocks: Block[]): Image | undefined {
  for (const b of blocks) {
    if (b.t === 'image') return b;
    if (b.t === 'gallery') return b.images[0];
    if (b.t === 'row') for (const c of b.cols) { const i = firstImage(c.items); if (i) return i; }
  }
}
/** The source text skips heading levels (H2 to H4). Close the gaps so the outline reads properly. */
export function outline(blocks: Block[]): Block[] {
  const stack: [number, number][] = [[1, 1]];
  const level = (n: number) => { if (n === 1) { stack.length = 1; return 1; } while (stack.length > 1 && stack.at(-1)![0] >= n) stack.pop(); const to = stack.at(-1)![1] + 1; stack.push([n, to]); return to; };
  const walk = (bs: Block[]): Block[] => bs.map((b) => {
    if (b.t === 'heading' && /^h[1-6]$/.test(b.l)) return { ...b, l: `h${level(+b.l[1])}` };
    if (b.t === 'html') { let now = 0; return { ...b, html: b.html.replace(/<(\/?)h([1-6])\b/g, (_, end, n) => { if (!end) now = level(+n); return `<${end}h${now}`; }) }; }
    if (b.t === 'row') return { ...b, cols: b.cols.map((c) => ({ ...c, items: walk(c.items) })) };
    return b;
  });
  return walk(blocks);
}
export function allImages(blocks: Block[]): Image[] {
  return blocks.flatMap((b) => b.t === 'image' ? [b] : b.t === 'gallery' ? b.images : b.t === 'row' ? b.cols.flatMap((c) => allImages(c.items)) : []);
}
export function videoIds(blocks: Block[]): string[] {
  return blocks.flatMap((b) => b.t === 'video' ? [b.id] : b.t === 'row' ? b.cols.flatMap((c) => videoIds(c.items)) : []);
}
/** Rows of the "Product Details" table. */
export function specs(page: Page): [string, string][] {
  if (page.specsUnconfirmed) return [];
  const html = (bs: Block[]): string => bs.map((b) => b.t === 'html' ? b.html : b.t === 'row' ? b.cols.map((c) => html(c.items)).join('') : '').join('');
  const clean = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/\s+/g, ' ').trim();
  const table = html(page.blocks).match(/Product Details:?[\s\S]*?<table>([\s\S]*?)<\/table>/)?.[1] ?? '';
  return [...table.matchAll(/<tr>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/g)]
    .map((m) => [clean(m[1]), clean(m[2])] as [string, string]).filter(([k, v]) => k && v && !/^I Deal In|Read More/.test(k));
}
export const guidesFor = (path: string) => pages.filter((p) => (p.kind === 'post' || p.kind === 'india') && p.products?.includes(path));
export function plainText(blocks: Block[]): string {
  return blocks.map((b) => b.t === 'html' ? b.html.replace(/<[^>]+>/g, ' ')
    : b.t === 'heading' ? b.text : b.t === 'row' ? b.cols.map((c) => plainText(c.items)).join(' ') : '')
    .join(' ').replace(/\s+/g, ' ').trim();
}
