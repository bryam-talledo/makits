import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { withData } from '../../../e2e/exif';
import { image, seen } from '../../../e2e/helpers';

const input = 'input[type=file]';
const result = (page: Page) => page.locator('.compress-result');

async function download(page: Page) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar', exact: true }).click();
  return event;
}
const sizeOf = async (page: Page) => (await readFile(await (await download(page)).path())).length;

test.beforeEach(async ({ page }) => {
  await page.goto('/comprimir-imagenes/', { waitUntil: 'networkidle' });
});

test('comprime una foto y le quita los datos ocultos', async ({ page }) => {
  const photo = await image(page, 'playa.jpg', [600, 400]);
  await page.setInputFiles(input, { ...photo, buffer: withData(photo.buffer) });
  await expect(result(page)).toContainText('600 × 400 px, JPG');
  const file = await download(page);
  expect(file.suggestedFilename()).toBe('playa-comprimida.jpg');
  const bytes = await readFile(await file.path());
  expect(bytes.length).toBeLessThan(photo.buffer.length);
  expect(bytes.includes('Acme')).toBe(false);
  expect(await seen(page, file)).toEqual({ width: 600, height: 400, corner: 'rojo' });

  await page.getByRole('slider', { name: 'Calidad de la imagen' }).fill('30');
  await expect(result(page)).toBeVisible();
  expect(await sizeOf(page)).toBeLessThan(bytes.length);
});

test('cambia el tamaño sin agrandar y convierte de formato', async ({ page }) => {
  await page.setInputFiles(input, [await image(page, 'grande.png', [1000, 500], 'image/png'), await image(page, 'chica.jpg', [300, 200])]);
  await page.getByRole('radio', { name: '800 px' }).check();
  await page.getByRole('radio', { name: 'WebP' }).check();
  await expect(result(page).nth(0)).toContainText('800 × 400 px, WEBP');
  await expect(result(page).nth(1)).toContainText('300 × 200 px, WEBP');

  await page.getByRole('radio', { name: 'Otro' }).check();
  await page.getByLabel('Lado más largo, en px').fill('0');
  await expect(page.getByText('Escribe un número entero de 1 a 10')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Descargar', exact: true })).toBeDisabled();
  await page.getByLabel('Lado más largo, en px').fill('100');
  await expect(result(page).nth(0)).toContainText('100 × 50 px');
  await expect(result(page).nth(1)).toContainText('100 × 67 px');

  const file = await download(page);
  expect(file.suggestedFilename()).toBe('imagenes-comprimidas.zip');
  expect(Object.keys(unzipSync(await readFile(await file.path()))).sort()).toEqual(['chica-comprimida.webp', 'grande-comprimida.webp']);
});

test('respeta el peso máximo, también cuando hay que reducir el tamaño', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'dni.jpg', [900, 600]));
  await page.getByRole('radio', { name: 'Peso máximo' }).check();
  for (const weight of [200, 20]) {
    await page.getByLabel('Peso máximo de cada una, en KB').fill(String(weight));
    await expect(result(page)).toBeVisible();
    expect(await sizeOf(page)).toBeLessThanOrEqual(weight * 1000);
  }
  await expect(result(page)).not.toContainText('900 × 600');
});

test('una foto girada sale derecha', async ({ page }) => {
  const photo = await image(page, 'girada.jpg', [400, 200]);
  await page.setInputFiles(input, { ...photo, buffer: withData(photo.buffer, 6) });
  await page.getByRole('radio', { name: 'PNG' }).check();
  await expect(result(page)).toContainText('200 × 400 px, PNG');
  // Con el giro 6, lo que estaba a la izquierda (rojo) queda arriba.
  expect(await seen(page, await download(page))).toEqual({ width: 200, height: 400, corner: 'rojo' });
});

test('lo transparente pasa a blanco en JPG', async ({ page }) => {
  const base64 = await page.evaluate(() => document.createElement('canvas').toDataURL('image/png').split(',')[1]!);
  await page.setInputFiles(input, { name: 'vacia.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') });
  await expect(page.getByText('Un PNG no pierde calidad')).toBeVisible();
  await page.getByRole('radio', { name: 'JPG' }).check();
  await expect(result(page)).toContainText('JPG');
  const bytes = [...(await readFile(await (await download(page)).path()))];
  const pixel = await page.evaluate(async (data) => {
    const context = new OffscreenCanvas(1, 1).getContext('2d')!;
    context.drawImage(await createImageBitmap(new Blob([new Uint8Array(data)])), 0, 0);
    return [...context.getImageData(0, 0, 1, 1).data];
  }, bytes);
  expect(pixel).toEqual([255, 255, 255, 255]);
});

test('avisa de lo que no puede abrir y deja seguir con el resto', async ({ page }) => {
  await page.setInputFiles(input, { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await expect(page.getByRole('alert')).toBeVisible();
  await page.setInputFiles(input, [{ name: 'rota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') }, await image(page, 'bien.jpg', [90, 60])]);
  await expect(page.locator('.images-problem')).toHaveCount(1);
  await expect(result(page)).toHaveCount(1);
  expect((await download(page)).suggestedFilename()).toBe('bien-comprimida.jpg');
  await page.getByRole('button', { name: 'Quitar rota.jpg' }).click();
  await expect(page.locator('.images-list li')).toHaveCount(1);
});
