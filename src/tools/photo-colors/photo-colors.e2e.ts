import { expect, type Page } from '@playwright/test';
import { drop, test } from '../../../e2e/helpers';

const input = 'input[type=file]';

/** Un PNG de 200 × 100 con tres franjas: 50 % lila, 30 % negro y 20 % coral. */
async function stripes(page: Page, name = 'franjas.png') {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 200;
    canvas.height = 100;
    const context = canvas.getContext('2d')!;
    for (const [color, x, width] of [['#c9b3f7', 0, 100], ['#000000', 100, 60], ['#ff6b4a', 160, 40]] as const) {
      context.fillStyle = color;
      context.fillRect(x, 0, width, 100);
    }
    return canvas.toDataURL('image/png').split(',')[1]!;
  });
  return { name, mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/es/colores-de-una-foto/', { waitUntil: 'networkidle' });
});

test('muestra los colores de la foto y los copia', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await page.setInputFiles(input, await stripes(page));
  const codes = page.locator('.photo-code');
  await expect(codes).toHaveText(['#c9b3f750%', '#00000030%', '#ff6b4a20%']);

  await page.getByRole('button', { name: 'Copiar #ff6b4a' }).click();
  await expect(page.getByRole('button', { name: 'Copiar #ff6b4a' })).toHaveText('Copiado');
  expect(await clipboard()).toBe('#ff6b4a');
  await page.getByLabel('RGB').check();
  await page.getByRole('button', { name: 'Copiar todos' }).click();
  await expect(page.getByRole('button', { name: 'Copiado', exact: true })).toBeVisible();
  expect(await clipboard()).toBe('rgb(201, 179, 247)\nrgb(0, 0, 0)\nrgb(255, 107, 74)');
});

test('tocar la foto da el color de ese punto', async ({ page }) => {
  await page.setInputFiles(input, await stripes(page));
  const canvas = page.locator('.photo-frame canvas');
  const { width, height } = (await canvas.boundingBox())!;
  await page.locator('.photo-frame').click({ position: { x: width * 0.9, y: height / 2 } });
  await expect(page.locator('.photo-code').first()).toHaveText('#ff6b4aPunto elegido');
  await page.locator('.photo-frame').click({ position: { x: width * 0.65, y: height / 2 } });
  await expect(page.locator('.photo-code').first()).toHaveText('#000000Punto elegido');

  // Otra foto empieza de cero.
  await page.setInputFiles(input, await stripes(page, 'otra.png'));
  await expect(page.getByRole('img', { name: 'Foto abierta: otra.png' })).toBeVisible();
  await expect(page.locator('.photo-code')).toHaveCount(3);
  await expect(canvas).toHaveCount(1);
});

test('avisa si el archivo no sirve y conserva la foto abierta', async ({ page }) => {
  await page.setInputFiles(input, { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await expect(page.getByText('Ese archivo no es una imagen')).toBeVisible();
  await page.setInputFiles(input, await stripes(page));
  await expect(page.getByRole('alert')).toHaveCount(0);
  await page.setInputFiles(input, { name: 'rota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no soy una foto') });
  await expect(page.getByText('Tu navegador no pudo abrir esa imagen')).toBeVisible();
  await expect(page.locator('.photo-code')).toHaveCount(3);
});

test('una foto que aún se abre no se pierde si la siguiente no sirve', async ({ page }) => {
  // Lo que abre las fotos llega tarde.
  let release = () => {};
  const late = new Promise<void>((done) => (release = done));
  await page.route(/photo\.worker-/, async (route) => {
    await late;
    await route.continue();
  });
  await page.reload();
  await page.setInputFiles(input, await stripes(page));
  await page.setInputFiles(input, { name: 'rota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('no soy una foto') });
  release();
  await expect(page.getByText('Tu navegador no pudo abrir esa imagen')).toBeVisible();
  await expect(page.locator('.photo-code')).toHaveCount(3);
});

test('con una foto abierta nada se desborda y todo se puede tocar', async ({ page }) => {
  await page.setInputFiles(input, await stripes(page, `${'nombre-larguisimo'.repeat(8)}.png`));
  await page.getByLabel('HSL').check();
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `a ${width}`).toBeLessThanOrEqual(0);
    for (const button of await page.locator('.photo button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});

test('se abre una sola foto a la vez, también al soltarla', async ({ page }) => {
  const zone = page.locator('.photo');
  await drop(zone, [await stripes(page), await stripes(page, 'otra.png')]);
  await expect(page.getByRole('alert')).toHaveText('Abre las fotos de una en una.');
  await drop(zone, [await stripes(page)]);
  await expect(page.locator('.photo-code')).toHaveCount(3);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('en una imagen transparente dice que no hay colores', async ({ page }) => {
  const base64 = await page.evaluate(() => document.createElement('canvas').toDataURL('image/png').split(',')[1]!);
  await page.setInputFiles(input, { name: 'vacia.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') });
  await expect(page.getByText('La imagen es transparente')).toBeVisible();
  await page.locator('.photo-frame').click();
  await expect(page.locator('.photo-code')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Copiar todos' })).toHaveCount(0);
});
