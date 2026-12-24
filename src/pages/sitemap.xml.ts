import type { APIRoute } from 'astro';
import { tools } from '../catalog/tools';
import { fallbackLocale, locales, localize } from '../shared/i18n';
import { texts } from '../shared/texts';

/** Las páginas que alguien puede buscar. Recientes y Configuración solo le sirven a quien ya usa Makits. */
const pages = [localize((locale) => texts[locale].home), ...tools.map((tool) => localize((locale) => tool[locale].path))];

/** Una entrada por página e idioma, cada una con la lista de sus traducciones. */
export const GET: APIRoute = ({ site }) => {
  const full = (path: string) => new URL(path, site).href;
  const entries = pages.flatMap((page) => {
    const link = (language: string, path: string) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${full(path)}"/>`;
    const versions = [...locales.map((locale) => link(locale, page[locale])), link('x-default', page[fallbackLocale])].join('\n');
    return locales.map((locale) => `  <url>\n    <loc>${full(page[locale])}</loc>\n${versions}\n  </url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
