// Mapa webu pro vyhledávače (https://jplusfk.cz/sitemap.xml).
// Obsahuje úvodní stránku, akce a podstránky s právními informacemi; nové stránky přibudou samy.
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

export const GET: APIRoute = async ({ site }) => {
  const base = site?.href ?? 'https://jplusfk.cz/';
  const dnes = new Date().toISOString().slice(0, 10);
  const stranky = await getCollection('stranky');
  const akce = await getCollection('akce', (a) => a.data.zverejnit);
  const adresy = [
    { loc: base, priority: '1.0' },
    ...(akce.length ? [{ loc: new URL('/akce/', base).href, priority: '0.8' }] : []),
    ...akce.map((a) => ({ loc: new URL(`/akce/${a.id}/`, base).href, priority: '0.6' })),
    ...stranky.map((s) => ({ loc: new URL(`/${s.id}/`, base).href, priority: '0.3' })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${adresy.map((a) => `  <url><loc>${a.loc}</loc><lastmod>${dnes}</lastmod><priority>${a.priority}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
