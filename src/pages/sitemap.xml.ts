import type { APIRoute } from 'astro';
import { services } from '../data/services';
import { site } from '../data/site';

// خريطة الموقع لمحركات البحث: تتحدث تلقائياً مع كل خدمة جديدة.
export const GET: APIRoute = () => {
  const today = new Date().toISOString().slice(0, 10);
  const pages: [string, string][] = [
    ['/', '1.0'],
    ['/about/', '0.8'],
    ['/works/', '0.8'],
    ['/contact/', '0.8'],
    ['/blog/', '0.5'],
    ...services.filter((s: any) => s.page !== false).map((s) => [`/services/${s.slug}/`, '0.9'] as [string, string]),
  ];
  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    pages.map(([p, pr]) => `  <url><loc>${new URL(p, site.url).href}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`).join('\n') +
    `\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
