import { pages, plainText } from '../lib/pages';
const weight = { category: 6, product: 5, india: 2, post: 1, location: 0 };
export const GET = () => Response.json(pages.map((p) => ({ p: p.path, t: p.h1, d: p.description, w: weight[p.kind], x: plainText(p.blocks).slice(0, 900) })));
