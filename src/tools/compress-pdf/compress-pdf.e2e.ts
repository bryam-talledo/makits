import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from '@cantoo/pdf-lib';
import { image, pdf, test } from '../../../e2e/helpers';

const input = 'input[type=file]';

/** Un PDF con una foto y otra imagen sin pérdida, como los de un escáner. */
async function scan(page: Page) {
  const document = await PDFDocument.create();
  const [photo, picture] = [await image(page, 'a', [1800, 1200]), await image(page, 'b', [600, 900], 'image/png')];
  document.addPage([400, 300]).drawImage(await document.embedJpg(photo.buffer), { x: 0, y: 0, width: 400, height: 267 });
  document.addPage([300, 400]).drawImage(await document.embedPng(picture.buffer), { x: 0, y: 0, width: 267, height: 400 });
  return { name: 'escaneo.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await document.save()) };
}

const level = (page: Page, name: string) => page.locator('.compress-levels label').filter({ has: page.getByRole('radio', { name }) });

test('dice cuánto pesa y cuánto pesaría con cada nivel, y descarga justo eso', async ({ page }) => {
  await page.goto('/es/comprimir-pdf/');
  const original = await scan(page);
  await page.setInputFiles(input, original);
  const shown = (bytes: number) => `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  const weight = page.locator('.compress-weight');
  await expect(weight).toContainText(`Ahora ${shown(original.buffer.length)}`);
  // Los tres pesos salen sin pedir nada.
  for (const name of ['Poco', 'Medio', 'Mucho']) await expect(level(page, name)).toContainText(/\d+(\.\d)? [KM]B −\d+\s?%/, { timeout: 20_000 });

  const sizes = [original.buffer.length];
  for (const name of ['Poco', 'Medio', 'Mucho']) {
    await page.getByRole('radio', { name }).check();
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar', exact: true }).click();
    expect((await event).suggestedFilename()).toBe('escaneo-comprimido.pdf');
    const bytes = await readFile(await (await event).path());
    sizes.push(bytes.length);
    const promised = bytes.length < 1024 ** 2 ? `${Math.round(bytes.length / 1024)} KB` : shown(bytes.length);
    await expect(weight).toContainText(`Comprimido ${promised}`);
    await expect(weight).toContainText(new RegExp(`${Math.round(100 - (100 * bytes.length) / original.buffer.length)}\\s?% menos`));
    await expect(level(page, name)).toContainText(promised);
    if (name !== 'Mucho') continue;

    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(2);
    const images = document.context.enumerateIndirectObjects().flatMap(([, item]) => (item instanceof PDFRawStream && item.dict.has(PDFName.of('Width')) ? [item.dict] : []));
    expect(images.map((dict) => dict.lookup(PDFName.of('Width'), PDFNumber).asNumber()).sort()).toEqual([1100, 600]);
    expect(images.map((dict) => String(dict.get(PDFName.of('Filter'))))).toEqual(['/DCTDecode', '/DCTDecode']);
  }
  expect(sizes[1]).toBeLessThan(sizes[0]!);
  expect(sizes[2]).toBeLessThan(sizes[1]!);
  expect(sizes[3]).toBeLessThan(sizes[1]! / 2);
});

test('dice cuándo no merece la pena', async ({ page }) => {
  await page.goto('/es/comprimir-pdf/');
  await page.setInputFiles(input, await pdf('texto.pdf', [100]));
  await expect(page.getByText('ya está muy ajustado')).toContainText('Quédate con el original.');
  await expect(level(page, 'Mucho')).toContainText('No baja');
  await expect(page.getByRole('button', { name: 'Descargar', exact: true })).toBeDisabled();
});

test('al cambiar de PDF, vuelve a calcular', async ({ page }) => {
  await page.goto('/es/comprimir-pdf/');
  await page.setInputFiles(input, await pdf('texto.pdf', [100]));
  await expect(page.getByText('ya está muy ajustado')).toBeVisible();
  await page.setInputFiles(input, await scan(page));
  await expect(page.locator('.compress-weight')).toContainText('% menos', { timeout: 20_000 });
  await expect(page.getByText('ya está muy ajustado')).toHaveCount(0);
});
