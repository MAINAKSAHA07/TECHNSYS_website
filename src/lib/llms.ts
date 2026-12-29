// Plain-text guides for AI assistants, built from the same data as the pages.
// Google ignores these files; some other AI tools read them.
import faq from '../data/faq.json';
import { byPath, pages, specs } from './pages';
import { products, site } from './site';
const url = (p: string) => 'https://www.technsys.com' + p;
const intro = `# Technsys

> Technsys (Engineering Products) makes cleaning and hygiene equipment for food, dairy and pharmaceutical plants. Established in ${site.since}, based in Bhiwandi, Maharashtra, India. It supplies customers across India and in the Gulf, South Africa and other APAC countries.

- Phone: ${site.phones.join(', ')}
- Email: ${site.email}
- Address: ${site.address}, India
- Prices are given on request. Equipment is available in standard and custom builds.
`;
export function short() {
  const line = (p: string) => { const g = byPath.get(p)!; return `- [${g.h1}](${url(p)}): ${g.description}`; };
  const guides = pages.filter((p) => p.kind === 'post' || p.kind === 'india').map((p) => line(p.path)).join('\n');
  return `${intro}\n## Company\n\n- [About Technsys](${url('/about-us/')}): Who the company is and how it works\n- [Contact](${url('/contact-us/')}): Phone, email, address and enquiry form\n- [Videos](${url('/video/')}): Machines at work\n- [Full product facts](${url('/llms-full.txt')}): Specifications and answers for every product\n\n${products.map((c) => `## ${c.text}\n\n${[c.href, ...c.children!.map((p) => p.href)].map(line).join('\n')}`).join('\n\n')}\n\n## Optional\n\n${guides}\n`;
}
export function full() {
  const qa = (f: { q: string; a: string }[] = []) => f.map((x) => `**${x.q}** ${x.a}`).join('\n\n');
  const table = (path: string) => { const t = byPath.get(path)!.compare; const row = (r: string[]) => `| ${r.join(' | ')} |`; return t ? `${t.title}\n\n${[row(t.cols), row(t.cols.map(() => '---')), ...t.rows.map((r) => row(r.cells))].join('\n')}\n\n` : ''; };
  const product = (path: string) => { const p = byPath.get(path)!, s = specs(p); return [`### ${p.h1}`, url(path), p.description, s.map(([k, v]) => `- ${k}: ${v}`).join('\n'), qa(p.faq)].filter(Boolean).join('\n\n'); };
  return `${intro}\n## Common questions\n\n${qa(faq)}\n\n${products.map((c) => `## ${c.text}\n\n${url(c.href)}\n\n${table(c.href)}${qa(byPath.get(c.href)!.faq)}\n\n${c.children!.map((p) => product(p.href)).join('\n\n')}`).join('\n\n')}\n`;
}
