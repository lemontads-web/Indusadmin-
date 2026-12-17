// Writes public/sitemap.xml from the built-in catalogue before each build.
// Run by `npm run build` (prebuild). Admin and utility pages are left out.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { NEEDS, INDUSTRIES } from '../src/data/needs.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const SITE = 'https://indus-heaters.vercel.app';
const products = JSON.parse(readFileSync(`${root}src/data/products.json`, 'utf8'));
const categories = [...new Set(products.map((p) => p.category))];
const today = new Date().toISOString().slice(0, 10);

const urls = [
  ['/', '1.0'], ['/products', '0.9'], ['/about', '0.6'], ['/contact', '0.7'], ['/enquiry', '0.6'], ['/privacy', '0.2'],
  ...categories.map((c) => [`/products?category=${c}`, '0.8']),
  ...NEEDS.map((n) => [`/products?need=${n.slug}`, '0.7']),
  ...INDUSTRIES.map((n) => [`/products?industry=${n.slug}`, '0.6']),
  ...products.map((p) => [`/products/${p.category}/${p.slug}`, '0.7']),
];
const esc = (s) => s.replace(/&/g, '&amp;');
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([path, pr]) => `  <url><loc>${esc(SITE + path)}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(`${root}public/sitemap.xml`, xml);
console.log(`sitemap.xml: ${urls.length} URLs`);
