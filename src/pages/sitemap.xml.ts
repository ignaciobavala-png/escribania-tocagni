// /sitemap.xml — el lastmod lo calcula astro.config.mjs (ultimo commit que
// toco la landing) y llega como constante de build. Las paginas por tramite
// salen de data/tramites.ts (ver paginasTramites).
import type { APIRoute } from 'astro';
import { tramites, urlTramite } from '../data/tramites';

const SITE = 'https://escribaniatocagni.com';

declare const __LANDING_LASTMOD__: string;

export const prerender = true;

// Paginas por tramite (data/tramites.ts), con el mismo lastmod que la landing.
function paginasTramites(lastmod: string): string {
  const url = (loc: string, mod: string, prio: string) =>
    `\n  <url>\n    <loc>${SITE}${loc}</loc>\n    <lastmod>${mod}</lastmod>\n    <priority>${prio}</priority>\n  </url>`;
  return (
    url('/tramites/', lastmod, '0.7') +
    tramites.map((t) => url(urlTramite(t), lastmod, '0.8')).join('')
  );
}

export const GET: APIRoute = () => {
  const lastmod = __LANDING_LASTMOD__;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>${paginasTramites(lastmod)}
</urlset>
`;
  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
