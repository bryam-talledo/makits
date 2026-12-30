import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, type Page } from '@playwright/test';
import { tools } from '../src/catalog/tools';
import { image, pdf, test } from './helpers';

// Sin esto, la página tarda más en verse y casi el doble en responder.
test('la página anuncia todo su código y no espera hojas de estilo', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });
  for (const path of ['/es/', '/es/contar-palabras/', '/es/unir-pdf/']) {
    scripts.length = 0;
    await page.goto(path);
    await expect(page.locator('link[rel=stylesheet]')).toHaveCount(0);
    const announced = await page.locator('link[rel=modulepreload]').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect(new Set(announced).size, 'sin repetidos').toBe(announced.length);
    expect(announced.length).toBeGreaterThan(5);
    // El visor de PDF, sus workers y lo que se abre al seguir con otra herramienta no se adelantan.
    expect(announced.filter((file) => /worker|\/pdf\./.test(file!))).toEqual([]);
    const late = scripts.filter((file) => !announced.includes(file) && !/worker|\/pdf\./.test(file));
    expect(late, `código sin anunciar en ${path}`).toEqual([]);
  }
});

test('al apuntar a una herramienta, su página ya viene en camino', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en el celular se adelanta al tocar, sin tiempo que comprobar');
  const problems: string[] = [];
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  await page.goto('/es/');
  const link = page.locator('.catalog a[href="/es/unir-pdf/"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  await page.waitForTimeout(500);
  await link.click();
  await page.waitForURL('**/unir-pdf/');
  const how = await page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming & { deliveryType: string }).deliveryType);
  expect(how).toBe('navigational-prefetch');
  expect(problems, 'la CSP deja pasar las reglas').toEqual([]);
});

test('cada página trae solo los textos de su idioma', async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() === 'script') scripts.push(response.text());
  });
  const codeOf = async (path: string) => {
    scripts.length = 0;
    await page.goto(path, { waitUntil: 'networkidle' });
    return (await Promise.all(scripts)).join('\n');
  };
  const [spanish, german] = [await codeOf('/es/unir-pdf/'), await codeOf('/de/pdf-zusammenfuegen/')];
  const [inSpanish, inGerman] = [tools.map((tool) => tool.es.summary), tools.map((tool) => tool.de.summary)];
  expect(inSpanish.filter((text) => !spanish.includes(text))).toEqual([]);
  expect(inGerman.filter((text) => spanish.includes(text))).toEqual([]);
  expect(inGerman.filter((text) => !german.includes(text))).toEqual([]);
  expect(inSpanish.filter((text) => german.includes(text))).toEqual([]);
});

test('el visor de PDF solo se descarga donde se ven las páginas', async ({ page }) => {
  const files: string[] = [];
  page.on('request', (request) => files.push(new URL(request.url()).pathname));
  const viewer = () => files.filter((file) => /\/pdf\.(worker\.min|\w+\.js)/.test(file)).length;
  for (const path of ['/es/comprimir-pdf/', '/es/contrasena-pdf/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    expect(viewer(), path).toBe(0);
  }
  await page.goto('/es/girar-pdf/', { waitUntil: 'networkidle' });
  expect(viewer()).toBe(2);
});

/** Deja favoritos y recientes guardados, y anota cuánto se mueve la página sola. */
async function watchMoves(page: Page) {
  // Sin la letra de Makits: al llegar, el título puede cambiar de líneas y mover la página, según la letra que
  // tenga cada equipo. Aquí solo se mide lo que mueven los favoritos y los recientes.
  await page.route('**/*.{woff,woff2}', (route) => route.abort());
  await page.addInitScript(() => {
    localStorage.setItem('makits-favorites', '["merge-pdf","word-counter","ya-no-existe"]');
    localStorage.setItem('makits-recents', '["merge-pdf","word-counter"]');
    Object.assign(window, { moved: 0 });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) (window as unknown as { moved: number }).moved += (entry as unknown as { value: number }).value;
    }).observe({ type: 'layout-shift', buffered: true });
  });
  return () => page.evaluate(() => (window as unknown as { moved: number }).moved);
}

test('los favoritos y los recientes no mueven la página al aparecer', async ({ page }) => {
  const moved = await watchMoves(page);
  // El código llega tarde, como con una red lenta: antes, ya se ve lo que hay.
  let release = () => {};
  await page.route('**/_astro/*.js', async (route) => {
    await new Promise<void>((done) => (release = ((before) => () => (before(), done()))(release)));
    await route.continue();
  });
  for (const [path, early] of [['/es/', '.favorites-spot a.card'], ['/es/recientes/', '.recents-waiting .card']] as const) {
    const opened = page.goto(path);
    await expect(page.locator(early)).toHaveCount(2);
    await expect(page.locator(early).first()).toBeVisible();
    await page.waitForTimeout(300);
    const waiting = setInterval(() => release(), 50);
    await opened;
    clearInterval(waiting);
    await expect(page.locator('.catalog').first().locator('strong')).toHaveText(['Unir PDF', 'Contar palabras']);
    await page.waitForTimeout(300);
    expect(await moved(), path).toBeLessThan(0.02);
  }
});

test('los favoritos tampoco mueven el listado si la página llega a trozos', async ({ page, baseURL }) => {
  const moved = await watchMoves(page);
  // La misma web, pero la portada se corta un momento justo antes de lo que pone los favoritos.
  const server = createServer(async (request, response) => {
    const answer = await fetch(baseURL + request.url!);
    response.setHeader('Content-Type', answer.headers.get('Content-Type')!);
    const body = Buffer.from(await answer.arrayBuffer());
    const cut = request.url === '/es/' ? body.indexOf('</astro-island>') : -1;
    if (cut > 0) {
      response.write(body.subarray(0, cut));
      await new Promise((done) => setTimeout(done, 500));
    }
    response.end(body.subarray(Math.max(cut, 0)));
  });
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done));
  try {
    await page.goto(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
    await expect(page.locator('.tools-favorites strong')).toHaveText(['Unir PDF', 'Contar palabras']);
    await expect(page.getByRole('region', { name: 'Herramientas' })).toBeVisible();
    await page.waitForTimeout(300);
    expect(await moved()).toBeLessThan(0.005);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

for (const [path, sheet] of [['/es/numerar-pdf/', '.number-sheet'], ['/es/firmar-pdf/', '.sign-sheet']] as const) {
  test(`${path} tiene la hoja con su forma antes de dibujarla`, async ({ page }) => {
    // El visor de PDF llega tarde.
    let release = () => {};
    const late = new Promise<void>((done) => (release = done));
    await page.route(/_astro\/pdf\.[\w-]{8}\.js/, async (route) => {
      await late;
      await route.continue();
    });
    await page.goto(path);
    await page.setInputFiles('input[type=file]', await pdf('apaisado.pdf', [800, 800]));
    // Firmar PDF pide antes la firma.
    if (path === '/es/firmar-pdf/') await page.getByRole('button', { name: 'Solo poner texto o fecha' }).click();
    const box = page.locator(sheet);
    await expect(box.locator('.pdf-waiting')).toBeVisible();
    const before = (await box.boundingBox())!;
    expect(before.width / before.height).toBeCloseTo(2, 1);
    release();
    await expect(box.locator('img').first()).toBeVisible();
    await expect(box.locator('.pdf-waiting')).toHaveCount(0);
    const after = (await box.boundingBox())!;
    expect(Math.abs(after.height - before.height)).toBeLessThan(2);
    // Ya dibujada, nada sigue latiendo. Las que siguen al desplazamiento no cuentan: no corren solas.
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((animation) => animation.timeline === document.timeline).length)).toBe(0);
  });
}

const long = { name: 'largo.txt', mimeType: 'text/plain', buffer: Buffer.from('palabra '.repeat(10_000)) };
const heavy = [
  ['/es/contar-palabras/', '.counter-main dd', '10,000'],
  ['/es/comprimir-imagenes/', '.compress-result', '900 × 600 px, JPG'],
  ['/es/colores-de-una-foto/', '.photo-code', '#'],
] as const;

for (const [path, result, expected] of heavy) {
  test(`${path} hace lo pesado fuera de la página, y en ella si no hay más remedio`, async ({ page }) => {
    // Lo que se cuenta o se abre en la propia página, que es lo que la congelaría.
    await page.addInitScript(() => {
      const here = { heavy: 0 };
      Object.assign(window, { here });
      const { segment } = Intl.Segmenter.prototype;
      Intl.Segmenter.prototype.segment = function (text) {
        if (text.length > 50_000) here.heavy++;
        return segment.call(this, text);
      };
      const open = window.createImageBitmap;
      window.createImageBitmap = ((source: ImageBitmapSource) => {
        if (source instanceof Blob) here.heavy++;
        return open(source);
      }) as typeof open;
    });
    const used = () => page.evaluate(() => (window as unknown as { here: { heavy: number } }).here.heavy);
    await page.goto(path);
    const file = path === '/es/contar-palabras/' ? long : await image(page, 'foto.jpg', [900, 600]);
    await page.setInputFiles('input[type=file]', file);
    await expect(page.locator(result).first()).toContainText(expected);
    expect(await used()).toBe(0);

    // Sin worker, por ejemplo si se cortó la conexión, el resultado es el mismo.
    await page.route(/\.worker-/, (route) => route.abort());
    await page.goto(path);
    await page.setInputFiles('input[type=file]', file);
    await expect(page.locator(result).first()).toContainText(expected);
    expect(await used()).toBeGreaterThan(0);
  });
}
