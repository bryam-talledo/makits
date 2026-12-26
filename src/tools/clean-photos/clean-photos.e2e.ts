import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { withData } from '../../../e2e/exif';
import { drop, image, seen, test } from '../../../e2e/helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/es/quitar-datos-de-fotos/', { waitUntil: 'networkidle' });
});

test('muestra los datos ocultos y los quita sin tocar la imagen', async ({ page }) => {
  const photo = await image(page, 'viaje.jpeg', [300, 200]);
  await page.setInputFiles('input[type=file]', { ...photo, buffer: withData(photo.buffer) });
  const data = page.locator('.hidden-data');
  await expect(data).toContainText('-12.0460, -77.0306');
  await expect(data).toContainText('2026-12-23 14:05');
  await expect(data).toContainText('Acme Phone 5');
  await expect(data).toContainText('Ana Secreta');
  await expect(data).toContainText('Y otros datos');

  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar sin datos' }).click();
  expect((await event).suggestedFilename()).toBe('viaje-sin-datos.jpeg');
  expect(await readFile(await (await event).path())).toEqual(photo.buffer);
});

test('una foto girada sigue viéndose derecha', async ({ page }) => {
  const photo = await image(page, 'girada.jpg', [300, 200]);
  await page.setInputFiles('input[type=file]', { ...photo, buffer: withData(photo.buffer, 6) });
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar sin datos' }).click();
  expect(await seen(page, await event)).toEqual({ width: 200, height: 300, corner: 'rojo' });
});

test('dice cuándo no hay nada y qué formatos no puede limpiar', async ({ page }) => {
  const gif = { name: 'punto.gif', mimeType: 'image/gif', buffer: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64') };
  await drop(page.locator('.images'), [await image(page, 'limpia.jpg', [90, 60]), gif]);
  await expect(page.getByText('No lleva datos ocultos.')).toBeVisible();
  await expect(page.getByText('Aquí solo se limpian JPG, PNG y WebP.')).toBeVisible();
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar sin datos' }).click();
  expect((await event).suggestedFilename()).toBe('limpia-sin-datos.jpg');
});
