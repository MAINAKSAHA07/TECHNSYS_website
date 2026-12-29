// Structured data (schema.org) for search engines and AI assistants.
// Only state what the page itself shows. No prices, ratings or reviews are
// included because Technsys does not publish any.
import { getImage } from 'astro:assets';
import { media } from './media';
import { products, site, social } from './site';
import { allImages, firstImage, specs, type Faq, type Page } from './pages';
import videos from '../data/videos.json';

const ORIGIN = 'https://www.technsys.com';
const abs = (p: string) => new URL(p, ORIGIN).href;
const ORG = { '@id': `${ORIGIN}/#organization` };

export const organization = {
  '@type': ['Organization', 'LocalBusiness'], ...ORG, name: site.name, alternateName: ['Technsys', 'TechnSys'], url: `${ORIGIN}/`,
  description: 'Manufacturer, supplier, exporter and importer of cleaning and hygiene equipment, chemical dosing systems and spraying systems.',
  logo: abs('/favicon.png'), image: abs('/favicon.png'), email: site.email, telephone: site.phones[0], foundingDate: String(site.since), hasMap: site.map,
  sameAs: social.map((s) => s.href),
  address: { '@type': 'PostalAddress', streetAddress: 'G6/111, Bhumi world industrial park, Pimplas', addressLocality: 'Bhiwandi', addressRegion: 'Maharashtra', postalCode: '421302', addressCountry: 'IN' },
  contactPoint: site.phones.map((telephone) => ({ '@type': 'ContactPoint', contactType: 'sales', telephone, email: site.email })),
  areaServed: ['India', 'South Africa', 'Gulf countries', 'Asia-Pacific'],
  knowsAbout: products.map((c) => c.text),
};
export const website = { '@type': 'WebSite', '@id': `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: 'Technsys', alternateName: site.name, inLanguage: 'en', publisher: ORG };

export const webPage = (p: { url: string; title: string; description?: string; image: string; type?: string; updated?: string }) => ({
  '@type': p.type ?? 'WebPage', '@id': `${p.url}#webpage`, url: p.url, name: p.title, description: p.description, inLanguage: 'en',
  isPartOf: { '@id': website['@id'] }, about: ORG, primaryImageOfPage: { '@type': 'ImageObject', url: p.image }, dateModified: p.updated,
});

export async function productSchema(page: Page) {
  const rows = specs(page), get = (k: RegExp) => rows.find(([n]) => k.test(n))?.[1];
  const image = await Promise.all([...new Set(allImages(page.blocks).map((i) => i.src))].slice(0, 6).map(async (src) =>
    abs((await getImage({ src: media(src), format: 'jpeg', width: Math.min(1200, media(src).width), background: '#ffffff' } as any)).src)));
  return {
    '@type': 'Product', '@id': `${abs(page.path)}#product`, name: page.h1, url: abs(page.path), description: page.description, image,
    brand: { '@type': 'Brand', name: 'Technsys' }, manufacturer: ORG, mainEntityOfPage: { '@id': `${abs(page.path)}#webpage` },
    category: products.find((c) => c.children!.some((p) => p.href === page.path))?.text ?? page.crumbs?.at(-2)?.text,
    model: get(/^Model/), material: get(/^(Material|MOC|Body Material)$/), countryOfOrigin: get(/^Country of Origin/) && { '@type': 'Country', name: 'India' },
    additionalProperty: rows.length ? rows.map(([name, value]) => ({ '@type': 'PropertyValue', name, value })) : undefined,
  };
}
export const articleSchema = (page: Page) => ({
  '@type': 'BlogPosting', '@id': `${abs(page.path)}#article`, headline: page.h1, description: page.description, datePublished: page.date, dateModified: page.updated ?? page.date,
  image: firstImage(page.blocks) && abs(media(firstImage(page.blocks)!.src).src), author: { '@type': 'Organization', name: 'Technsys', url: `${ORIGIN}/about-us/` }, publisher: ORG, inLanguage: 'en',
  mainEntityOfPage: { '@id': `${abs(page.path)}#webpage` },
});
export const listSchema = (path: string, items: { text: string; href: string }[]) => ({
  '@type': 'ItemList', '@id': `${abs(path)}#list`, numberOfItems: items.length,
  itemListElement: items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, name: i.text, url: abs(i.href) })),
});
/** Google stopped showing FAQ results in 2026. Other engines and assistants can still read this. */
export const faqSchema = (path: string, items: Faq[]) => ({
  '@type': 'FAQPage', '@id': `${abs(path)}#faq`,
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});
export const videoSchema = (id: string) => {
  const v = (videos as Record<string, { title: string; channel: string; uploaded: string; duration: string }>)[id];
  return { '@type': 'VideoObject', name: v.title, description: `${v.title}. Video by Technsys.`, thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, uploadDate: v.uploaded, duration: v.duration,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}`, url: `https://www.youtube.com/watch?v=${id}`, publisher: ORG };
};
