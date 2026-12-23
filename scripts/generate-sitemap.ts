/**
 * Generates public/sitemap.xml and public/robots.txt from src/data.
 * Runs automatically before every build (npm run build). Run manually with: npm run sitemap
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { site } from '../src/data/site';
import { packages } from '../src/data/packages';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const today = new Date().toISOString().slice(0, 10);

const pages: { path: string; priority: string; changefreq: string }[] = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/packages', priority: '0.9', changefreq: 'weekly' },
  ...packages.map((p) => ({ path: `/packages/${p.slug}`, priority: '0.8', changefreq: 'monthly' })),
  { path: '/services', priority: '0.7', changefreq: 'monthly' },
  { path: '/about', priority: '0.6', changefreq: 'yearly' },
  { path: '/gallery', priority: '0.5', changefreq: 'monthly' },
  { path: '/contact', priority: '0.7', changefreq: 'yearly' },
  { path: '/plan-trip', priority: '0.8', changefreq: 'monthly' },
  { path: '/book', priority: '0.8', changefreq: 'yearly' },
  { path: '/refund-policy', priority: '0.3', changefreq: 'yearly' },
  { path: '/terms', priority: '0.3', changefreq: 'yearly' },
  { path: '/privacy-policy', priority: '0.3', changefreq: 'yearly' },
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${site.url}${p.path === '/' ? '/' : p.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${site.url}/sitemap.xml
`;

writeFileSync(path.join(root, 'public', 'sitemap.xml'), xml);
writeFileSync(path.join(root, 'public', 'robots.txt'), robots);
console.log(`sitemap.xml written with ${pages.length} URLs for ${site.url}`);
