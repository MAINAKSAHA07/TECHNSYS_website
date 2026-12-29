# Technsys website

A copy of technsys.com built with [Astro](https://astro.build). It produces plain, fast pages with no WordPress or database.

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm install` | Set up (once) |
| `npm run dev` | Work on the site, at http://localhost:4321 |
| `npm run build` | Build the finished site into `dist/` |
| `npm run check` | Check the build for broken links, missing headings, titles and image descriptions |

## Where to change things

| To change | Edit |
| --- | --- |
| Phone numbers, email, address, social links, menu, languages | `src/lib/site.ts` |
| Home, About, Contact, Video | `src/pages/*.astro` |
| Any product, category, location or article page | `src/data/pages/<page-address>.json` |
| Images | `src/assets/media/` |
| Video titles | `src/data/videos.json`, with a thumbnail in `src/assets/yt/<video id>.jpg` |
| Colours, fonts, spacing | `src/styles/site.css` (the steps are listed at the top) |
| Redirects from old addresses | `netlify.toml` |
| Search title, description and questions for a page | `title`, `description` and `faq` in `src/data/pages/<page-address>.json` |
| Home page questions | `src/data/faq.json` |
| Structured data for search engines and AI tools | `src/lib/schema.ts` |
| `llms.txt` files for AI tools | Built automatically by `src/lib/llms.ts` |

When a page really changes, set its `updated` date so the sitemap shows it. Only add prices, ratings or reviews to the structured data if they are real and shown on the page.

## Test mode and launch

By default the site is in **test mode**: hidden from search engines, no analytics, and forms send nothing.

To launch:

1. In Netlify, turn on form detection and add an email notification to sales@technsys.com.
2. Set the environment variable `SITE_LIVE` to `true` and redeploy.
3. Send one test enquiry and confirm that it arrives.
4. Point only the website records for technsys.com at Netlify. Leave the mail records alone, as email runs on the old server.
5. Submit `https://www.technsys.com/sitemap-index.xml` in Google Search Console and Bing Webmaster Tools.
6. In Search Console, check that the site is included in Search generative AI features.
