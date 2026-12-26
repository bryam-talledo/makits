import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { withData } from '../../../e2e/exif';
import { image, seen, test } from '../../../e2e/helpers';

const input = 'input[type=file]';
const result = (page: Page) => page.locator('.compress-result');

async function download(page: Page) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar', exact: true }).click();
  return event;
}
const sizeOf = async (page: Page) => (await readFile(await (await download(page)).path())).length;

test.beforeEach(async ({ page }) => {
  await page.goto('/es/comprimir-imagenes/', { waitUntil: 'networkidle' });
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

const level = (page: Page, name: string) => page.locator('.compress-levels label').filter({ has: page.getByRole('radio', { name }) });
const kilobytes = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

test('dice cuánto pesan todas y cuánto pesarían con cada nivel, y descarga justo eso', async ({ page }) => {
  const photos = [await image(page, 'uno.jpg', [900, 600]), await image(page, 'dos.jpg', [600, 900])];
  await page.setInputFiles(input, photos);
  const weight = page.locator('.compress-weight');
  await expect(weight).toContainText(`Ahora ${kilobytes(photos[0]!.buffer.length + photos[1]!.buffer.length)}`);
  await expect(page.getByRole('radio', { name: 'Medio' })).toBeChecked();
  // Los tres pesos salen sin pedir nada.
  for (const name of ['Poco', 'Medio', 'Mucho']) await expect(level(page, name)).toContainText(/\d+ KB −\d+\s?%/);

  const totals: number[] = [];
  for (const name of ['Poco', 'Medio', 'Mucho']) {
    await page.getByRole('radio', { name }).check();
    await expect(weight).toContainText('% menos');
    const files = Object.values(unzipSync(await readFile(await (await download(page)).path())));
    const total = files.reduce((sum, { length }) => sum + length, 0);
    totals.push(total);
    await expect(weight).toContainText(`Comprimido ${kilobytes(total)}`);
    await expect(level(page, name)).toContainText(kilobytes(total));
  }
  expect(totals[1]).toBeLessThan(totals[0]!);
  expect(totals[2]).toBeLessThan(totals[1]!);
});

test('el nivel y el deslizador mandan sobre la misma calidad', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'uno.jpg', [300, 200]));
  const slider = page.getByRole('slider', { name: 'Calidad de la imagen' });
  await page.getByRole('radio', { name: 'Mucho' }).check();
  await expect(slider).toHaveValue('50');
  await slider.fill('65');
  await expect(page.locator('.compress-levels :checked')).toHaveCount(0);
  await page.reload();
  await page.setInputFiles(input, await image(page, 'uno.jpg', [300, 200]));
  await expect(slider).toHaveValue('65');
  await slider.fill('80');
  await expect(page.getByRole('radio', { name: 'Medio' })).toBeChecked();
});

test('dice cuándo no baja o pesaría más', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'foto.jpg', [600, 400]));
  const weight = page.locator('.compress-weight');
  await page.getByRole('radio', { name: 'PNG' }).check();
  await expect(weight).toContainText('% más');
  // Un PNG no tiene calidad: no hay niveles que elegir.
  await expect(page.locator('.compress-levels')).toHaveCount(0);
  await page.getByRole('radio', { name: 'Peso máximo' }).check();
  await page.getByLabel('Peso máximo de cada una, en KB').fill('1');
  await expect(weight).toContainText('?');
});
