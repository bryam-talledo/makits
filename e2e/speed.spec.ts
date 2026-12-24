import { expect } from '@playwright/test';
import { test } from './helpers';

// Sin esto, la página tarda más en verse y casi el doble en responder.
test('la página anuncia todo su código y no espera hojas de estilo', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
  });
  for (const path of ['/', '/contar-palabras/', '/unir-pdf/']) {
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
  await page.goto('/');
  const link = page.locator('.catalog a[href="/unir-pdf/"]').first();
  await link.scrollIntoViewIfNeeded();
  await link.hover();
  await page.waitForTimeout(500);
  await link.click();
  await page.waitForURL('**/unir-pdf/');
  const how = await page.evaluate(() => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming & { deliveryType: string }).deliveryType);
  expect(how).toBe('navigational-prefetch');
  expect(problems, 'la CSP deja pasar las reglas').toEqual([]);
});
