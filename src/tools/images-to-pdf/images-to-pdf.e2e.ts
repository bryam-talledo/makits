import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';
import { withData } from '../../../e2e/exif';
import { image, test } from '../../../e2e/helpers';

const input = 'input[type=file]';

async function create(page: Page) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Crear y descargar' }).click();
  const download = await event;
  const bytes = await readFile(await download.path());
  const document = await PDFDocument.load(bytes);
  return { name: download.suggestedFilename(), bytes, turns: document.getPages().map((item) => item.getRotation().angle), sizes: document.getPages().map((item) => [item.getWidth(), item.getHeight()].map(Math.round)) };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/es/imagenes-a-pdf/', { waitUntil: 'networkidle' });
});

test('junta las imágenes en el orden elegido, con cada hoja girada como su imagen', async ({ page }) => {
  await page.setInputFiles(input, [await image(page, 'ancha.jpg', [300, 200]), await image(page, 'alta.png', [200, 300], 'image/png')]);
  await expect(page.getByText('El PDF tendrá 2 páginas.')).toBeVisible();
  await page.getByRole('button', { name: 'Subir alta.png' }).click();
  await expect(page.getByRole('button', { name: 'Subir alta.png' })).toBeFocused();
  expect(await create(page)).toMatchObject({ name: 'alta.pdf', sizes: [[595, 842], [842, 595]] });
  await expect(page.getByText('PDF creado: 2 imágenes')).toBeVisible();

  await page.getByRole('radio', { name: 'Como la imagen' }).check();
  await expect(page.getByText('PDF creado')).toHaveCount(0);
  await expect(page.getByLabel('Dejar un margen')).toHaveCount(0);
  expect((await create(page)).sizes).toEqual([[150, 225], [225, 150]]);
});

test('una foto girada sale derecha y sin sus datos ocultos', async ({ page }) => {
  const photo = await image(page, 'foto.jpg', [300, 200]);
  await page.setInputFiles(input, [{ ...photo, buffer: withData(photo.buffer, 6) }, { ...photo, name: 'otra.jpg', buffer: withData(photo.buffer) }]);
  await page.getByRole('radio', { name: 'Como la imagen' }).check();
  const { sizes, bytes } = await create(page);
  expect(sizes).toEqual([[150, 225], [225, 150]]);
  for (const secret of ['Acme', 'Secreta', 'secreto', 'escondido']) expect(bytes.includes(secret)).toBe(false);
});

test('una imagen que no se abre queda fuera', async ({ page }) => {
  await page.setInputFiles(input, { name: 'rota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') });
  await expect(page.locator('.images-problem')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Crear y descargar' })).toBeDisabled();
  await page.setInputFiles(input, await image(page, 'bien.jpg', [90, 60]));
  expect((await create(page)).sizes).toHaveLength(1);
});

test('gira solo la foto que se elige, y su página con ella', async ({ page }) => {
  await page.setInputFiles(input, [await image(page, 'ancha.jpg', [300, 200]), await image(page, 'otra.jpg', [300, 200])]);
  await page.getByRole('button', { name: 'Girar ancha.jpg' }).click();
  await expect(page.getByText('200 × 300 px')).toBeVisible();
  await expect(page.getByText('ancha.jpg, girada 90 grados')).toBeAttached();
  expect((await create(page)).turns).toEqual([90, 0]);

  // Lo ya creado deja de valer, y el giro acompaña a la foto si cambia de sitio.
  await page.getByRole('button', { name: 'Girar ancha.jpg' }).click();
  await expect(page.getByText('PDF creado')).toHaveCount(0);
  await page.getByRole('button', { name: 'Bajar ancha.jpg' }).click();
  expect((await create(page)).turns).toEqual([0, 180]);
});

test('explica qué es el margen solo si se pide', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'foto.jpg', [90, 60]));
  const help = page.getByText('Es un borde blanco de 1 cm');
  await expect(help).toBeHidden();
  await page.getByRole('button', { name: 'Qué es el margen' }).click();
  await expect(help).toBeVisible();
  await expect(page.getByLabel('Dejar un margen')).toBeChecked();
});
