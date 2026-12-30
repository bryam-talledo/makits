import { expect } from '@playwright/test';
import { tools } from '../src/catalog/tools';
import { locales } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';
import { pagesIn, test } from './helpers';

// Lo que leen los buscadores y las aplicaciones que muestran la vista previa de un enlace.

const SITE = 'https://makits.bryam-talledo-github.workers.dev';

test('cada página trae su vista previa para compartirla', async ({ page, request }) => {
  for (const path of [...pagesIn('es'), '/', tools[0]!.de.path]) {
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

test('cada página dice a los buscadores su dirección completa en cada idioma', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  const versions = await page.locator('link[rel=alternate]').evaluateAll((links) => links.map((link) => [link.getAttribute('hreflang'), link.getAttribute('href')]));
  const merge = tools.find(({ id }) => id === 'merge-pdf')!;
  expect(versions).toEqual([...locales.map((locale) => [locale, SITE + merge[locale].path]), ['x-default', SITE + merge.en.path]]);
});

test('la portada dice el nombre del sitio y los títulos caben en los resultados', async ({ page }) => {
  await page.goto('/es/');
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(data).toMatchObject({ '@type': 'WebSite', name: 'Makits', url: `${SITE}/` });
  const long = tools.flatMap((tool) => locales.map((locale) => tool[locale].title)).filter((title) => title.length > 56);
  expect(long).toEqual([]);
});

test('la guía y las herramientas parecidas llegan en la página, sin esperar al código', async ({ request }) => {
  const html = await (await request.get('/es/generar-contrasenas/')).text();
  expect(html).toContain('¿Qué largo debe tener una contraseña segura?');
  expect(html).toContain('También te puede servir');
  // Sin guía en un idioma, no sale la de otro.
  expect(await (await request.get('/de/passwort-generator/')).text()).not.toContain('Häufige Fragen');
});

test('Google puede comprobar que la web es nuestra', async ({ request }) => {
  // Lo da Search Console. Google lo revisa de vez en cuando: si falta o cambia, se pierde el acceso.
  const file = 'google7af5bee614e8c2d2.html';
  expect((await (await request.get(`/${file}`)).text()).trim()).toBe(`google-site-verification: ${file}`);
});
