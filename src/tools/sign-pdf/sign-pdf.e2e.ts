import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { PDFDocument, PDFDict, PDFName } from '@cantoo/pdf-lib';
import { pdf, test } from '../../../e2e/helpers';

const input = 'input[type=file]';

async function draw(page: Page) {
  const pad = page.locator('.sign-pad canvas');
  await pad.scrollIntoViewIfNeeded();
  const box = (await pad.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.6);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.3, { steps: 5 });
  await page.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.7, { steps: 5 });
  await page.mouse.up();
}

/** En qué páginas hay una imagen puesta. */
async function signedPages(page: Page) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Firmar y descargar' }).click();
  const document = await PDFDocument.load(await readFile(await (await event).path()));
  const pages = document.getPages().flatMap(({ node }, index) => (node.Resources()?.lookupMaybe(PDFName.of('XObject'), PDFDict)?.keys().length ? [index + 1] : []));
  return { name: (await event).suggestedFilename(), pages };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/es/firmar-pdf/');
  await page.setInputFiles(input, await pdf('contrato.pdf', [300, 300, 300]));
});

test('dibuja la firma y la pone en la última página, o en todas', async ({ page }) => {
  const use = page.getByRole('button', { name: 'Usar esta firma' });
  await expect(use).toBeDisabled();
  await draw(page);
  await page.getByRole('button', { name: 'Deshacer' }).click();
  await expect(use).toBeDisabled();
  await draw(page);
  await use.click();
  await expect(page.getByText('Página 3 / 3')).toBeVisible();
  expect(await signedPages(page)).toEqual({ name: 'contrato-firmado.pdf', pages: [3] });
  await expect(page.getByText('PDF firmado: 1 firma')).toBeVisible();

  await page.getByRole('button', { name: 'Poner en todas las páginas' }).click();
  await page.getByRole('button', { name: 'Página anterior' }).click();
  await page.getByRole('button', { name: 'Quitar de esta página' }).click();
  expect((await signedPages(page)).pages).toEqual([1, 3]);
});

test('la firma se mueve arrastrándola o con el teclado, sin salirse', async ({ page }) => {
  await draw(page);
  await page.getByRole('button', { name: 'Usar esta firma' }).click();
  await expect(page.locator('.sign-sheet > img')).toBeVisible();
  const mark = page.getByRole('button', { name: /^Tu firma/ });
  const sheet = page.locator('.sign-sheet');
  const place = async () => {
    const [a, b] = [(await mark.boundingBox())!, (await sheet.boundingBox())!];
    return { left: a.x - b.x, top: a.y - b.y, right: b.x + b.width - a.x - a.width };
  };
  await mark.scrollIntoViewIfNeeded();
  const before = await place();
  const box = (await mark.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 60, box.y + box.height / 2 - 80, { steps: 4 });
  await page.mouse.up();
  const after = await place();
  expect(before.left - after.left).toBeCloseTo(60, -0.5);
  expect(before.top - after.top).toBeCloseTo(80, -0.5);

  await mark.press('ArrowUp');
  expect((await place()).top).toBeLessThan(after.top);
  await page.getByLabel('Tamaño de la firma').fill('70');
  for (let i = 0; i < 40; i++) await mark.press('ArrowRight');
  expect((await place()).right).toBeGreaterThanOrEqual(0);
});

test('saca la firma de una foto en papel', async ({ page }) => {
  const photo = async (line: boolean) => {
    const base64 = await page.evaluate((line) => {
      const canvas = Object.assign(document.createElement('canvas'), { width: 400, height: 300 });
      const context = canvas.getContext('2d')!;
      context.fillStyle = '#e8e4d8';
      context.fillRect(0, 0, 400, 300);
      context.fillStyle = '#1a2a80';
      if (line) context.fillRect(100, 140, 200, 20);
      return canvas.toDataURL('image/png').split(',')[1]!;
    }, line);
    return { name: 'firma.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') };
  };
  const picker = page.locator('.sign-pad input[type=file]');
  await picker.setInputFiles(await photo(false));
  await expect(page.getByRole('alert')).toContainText('No se distingue una firma');
  await picker.setInputFiles(await photo(true));
  const mark = page.locator('.sign-mark img');
  // Solo queda el trazo: 200 × 20.
  await expect.poll(() => mark.evaluate((element: HTMLImageElement) => [element.naturalWidth, element.naturalHeight])).toEqual([200, 20]);
  expect((await signedPages(page)).pages).toEqual([3]);
});

/** Cuántas imágenes tiene cada página. */
async function imagesIn(page: Page, action: string) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: action }).click();
  const document = await PDFDocument.load(await readFile(await (await event).path()));
  const counts = document.getPages().map(({ node }) => node.Resources()?.lookupMaybe(PDFName.of('XObject'), PDFDict)?.keys().length ?? 0);
  return { name: (await event).suggestedFilename(), counts };
}

test('pone textos y la fecha de hoy junto a la firma', async ({ page }) => {
  await page.clock.setFixedTime(new Date(2027, 2, 5, 12));
  await draw(page);
  await page.getByRole('button', { name: 'Usar esta firma' }).click();
  await page.getByRole('button', { name: 'Texto', exact: true }).click();
  const field = page.getByRole('textbox', { name: 'Texto' });
  await expect(field).toBeFocused();
  // Sin escribir nada se ve una guía, que no cuenta.
  await expect(page.getByRole('button', { name: /^Tu texto/ })).toBeVisible();
  await field.fill('Ana Quispe Ñahui 日本');
  const name = page.getByRole('button', { name: /^Ana Quispe/ });
  const narrow = (await name.boundingBox())!;
  await field.fill('Ana Quispe Ñahui 日本, gerente');
  const wide = (await name.boundingBox())!;
  expect(wide.width).toBeGreaterThan(narrow.width);
  expect(wide.height).toBeCloseTo(narrow.height, 0);

  await page.getByRole('button', { name: 'Página anterior' }).click();
  await page.getByRole('button', { name: 'Fecha de hoy' }).click();
  const date = page.getByRole('button', { name: /^05\/03\/2027/ });
  await expect(date).toBeVisible();
  await expect(name).toHaveCount(0);
  const before = (await date.boundingBox())!;
  await date.press('ArrowRight');
  expect((await date.boundingBox())!.x).toBeGreaterThan(before.x);

  expect(await imagesIn(page, 'Firmar y descargar')).toEqual({ name: 'contrato-firmado.pdf', counts: [0, 1, 2] });
  await expect(page.getByText('PDF firmado: 1 firma + 2 textos')).toBeVisible();

  await page.getByRole('button', { name: 'Quitar este texto' }).click();
  await expect(date).toHaveCount(0);
  expect((await imagesIn(page, 'Firmar y descargar')).counts).toEqual([0, 0, 2]);
});

test('se puede rellenar sin firmar, y firmar después', async ({ page }) => {
  await page.getByRole('button', { name: 'Solo poner texto o fecha' }).click();
  await expect(page.getByRole('button', { name: 'Firmar y descargar' })).toBeDisabled();
  await page.getByRole('button', { name: 'Texto', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Firmar y descargar' })).toBeDisabled();
  await page.getByRole('textbox', { name: 'Texto' }).fill('Aprobado');
  expect(await imagesIn(page, 'Descargar PDF')).toEqual({ name: 'contrato-completado.pdf', counts: [0, 0, 1] });

  await page.getByRole('button', { name: 'Poner firma' }).click();
  await draw(page);
  await page.getByRole('button', { name: 'Usar esta firma' }).click();
  await expect(page.getByRole('button', { name: /^Aprobado/ })).toBeVisible();
  expect((await imagesIn(page, 'Firmar y descargar')).counts).toEqual([0, 0, 2]);
});
