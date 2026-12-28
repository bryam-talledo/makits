import { readFile } from 'node:fs/promises';
import { expect, type Download, type Page } from '@playwright/test';
import { withData } from '../../../e2e/exif';
import { image, test } from '../../../e2e/helpers';

test.beforeEach(async ({ page }) => {
  await page.goto('/es/tapar-datos-de-una-foto/', { waitUntil: 'networkidle' });
});

const frame = (page: Page) => page.locator('.redact-frame');
const download = async (page: Page) => {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar tapada' }).click();
  return event;
};

/** El color de un punto de la imagen descargada, con `x` e `y` de 0 a 1. */
async function colorAt(page: Page, file: Download, x: number, y: number) {
  const bytes = [...(await readFile(await file.path()))];
  return page.evaluate(async ({ data, x, y }) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
    context.drawImage(bitmap, 0, 0);
    const [red, green, blue] = context.getImageData(Math.floor(x * bitmap.width), Math.floor(y * bitmap.height), 1, 1).data;
    return red! + green! + blue! < 30 ? 'negro' : red! + green! + blue! > 735 ? 'blanco' : 'foto';
  }, { data: bytes, x, y });
}

/** Arrastra sobre la foto, de un punto a otro en partes de su tamaño. */
async function cover(page: Page, from: [number, number], to: [number, number]) {
  await frame(page).scrollIntoViewIfNeeded();
  const box = (await frame(page).boundingBox())!;
  await page.mouse.move(box.x + from[0] * box.width, box.y + from[1] * box.height);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0] * box.width, box.y + to[1] * box.height, { steps: 4 });
  await page.mouse.up();
}

test('tapa lo que se marca arrastrando y la copia sale sin datos ocultos', async ({ page }) => {
  const photo = await image(page, 'dni.jpg', [300, 200]);
  await page.setInputFiles('input[type=file]', { ...photo, buffer: withData(photo.buffer) });
  await expect(page.getByRole('button', { name: 'Descargar tapada' })).toBeDisabled();
  await cover(page, [0.2, 0.2], [0.6, 0.6]);

  const file = await download(page);
  expect(file.suggestedFilename()).toBe('dni-tapada.jpg');
  expect(await colorAt(page, file, 0.4, 0.4)).toBe('negro');
  expect(await colorAt(page, file, 0.8, 0.8)).toBe('foto');
  expect((await readFile(await file.path())).includes('Ana Secreta')).toBe(false);
});

test('se puede poner, mover y quitar un recuadro sin arrastrar', async ({ page }) => {
  await page.setInputFiles('input[type=file]', await image(page, 'captura.png', [300, 200], 'image/png'));
  await page.getByRole('button', { name: 'Añadir recuadro' }).click();
  const box = page.getByRole('button', { name: /^Recuadro 1/ });
  const before = (await box.boundingBox())!;
  await box.press('ArrowRight');
  await box.press('Shift+ArrowDown');
  const after = (await box.boundingBox())!;
  expect(after.x).toBeGreaterThan(before.x);
  expect(after.height).toBeGreaterThan(before.height);

  await page.getByText('Blanco').click();
  const file = await download(page);
  expect(file.suggestedFilename()).toBe('captura-tapada.png');
  expect(await colorAt(page, file, 0.5, 0.46)).toBe('blanco');

  await page.getByRole('button', { name: 'Quitar recuadro' }).click();
  await expect(box).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Descargar tapada' })).toBeDisabled();
});

test('un toque sin arrastrar no deja un recuadro', async ({ page }) => {
  await page.setInputFiles('input[type=file]', await image(page, 'foto.jpg', [300, 200]));
  await frame(page).click();
  await expect(page.locator('.redact-box')).toHaveCount(0);
});

test('dice qué hacer con un archivo que no es una imagen', async ({ page }) => {
  await page.setInputFiles('input[type=file]', { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await expect(page.getByRole('alert')).toContainText('Aquí solo se pueden abrir imágenes');
});
