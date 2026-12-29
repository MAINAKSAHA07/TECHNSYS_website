import { LIVE } from '../lib/site';
export const GET = () => new Response(LIVE ? 'User-agent: *\nAllow: /\n\nSitemap: https://www.technsys.com/sitemap-index.xml\n' : 'User-agent: *\nDisallow: /\n');
