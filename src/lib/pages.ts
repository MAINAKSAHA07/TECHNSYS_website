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
};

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
export function plainText(blocks: Block[]): string {
  return blocks.map((b) => b.t === 'html' ? b.html.replace(/<[^>]+>/g, ' ')
    : b.t === 'heading' ? b.text : b.t === 'row' ? b.cols.map((c) => plainText(c.items)).join(' ') : '')
    .join(' ').replace(/\s+/g, ' ').trim();
}
