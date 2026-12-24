import { expect } from '@playwright/test';
import { tools } from '../src/catalog/tools';
import { locales } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';
import { pagesIn, test } from './helpers';

// Lo que leen los buscadores y las aplicaciones que muestran la vista previa de un enlace.

const SITE = 'https://makits.netlify.app';

test('cada página trae su vista previa para compartirla', async ({ page, request }) => {
  for (const path of [...pagesIn('es'), '/en/', tools[0]!.de.path]) {
    const html = await (await request.get(path)).text();
    await page.setContent(html.replace(/<script[\s\S]*?<\/script>|<link rel="stylesheet"[^>]*>/g, ''), { waitUntil: 'commit' });
    const meta = (name: string) => page.locator(`meta[property="${name}"]`).getAttribute('content');
    expect(await meta('og:title'), path).toBe(await page.title());
    expect(await meta('og:description'), path).toBe(await page.locator('meta[name=description]').getAttribute('content'));
    expect(await meta('og:url'), path).toBe(SITE + path);
    expect(await page.locator('link[rel=canonical]').getAttribute('href'), path).toBe(SITE + path);
    expect(new URL((await meta('og:image'))!).pathname, path).toBe('/compartir.png');
  }
});

test('la imagen de la vista previa mide lo que dice y pesa poco', async ({ request }) => {
  const image = await (await request.get('/compartir.png')).body();
  // En un PNG, el ancho y el alto van en los bytes 16 y 20.
  expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([1200, 630]);
  // WhatsApp ignora las que pasan de unos 300 KB.
  expect(image.length).toBeLessThan(300_000);
});

test('el mapa del sitio tiene todas las herramientas en todos los idiomas, y existen', async ({ request, page }) => {
  expect(await (await request.get('/robots.txt')).text()).toContain(`Sitemap: ${SITE}/sitemap.xml`);
  const xml = await (await request.get('/sitemap.xml')).text();
  const found = await page.evaluate((source) => {
    const document = new DOMParser().parseFromString(source, 'application/xml');
    return document.querySelector('parsererror') ? [] : [...document.querySelectorAll('loc')].map((item) => item.textContent!);
  }, xml);
  const expected = locales.flatMap((locale) => [texts[locale].home, ...tools.map((tool) => tool[locale].path)]);
  expect(found.sort()).toEqual(expected.map((path) => SITE + path).sort());
  for (const path of expected) expect((await request.get(path)).status(), path).toBe(200);
});
