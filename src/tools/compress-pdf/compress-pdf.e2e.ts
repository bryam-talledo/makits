import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PDFDocument, PDFName, PDFNumber, PDFRawStream } from '@cantoo/pdf-lib';
import { image, pdf } from '../../../e2e/helpers';

const input = 'input[type=file]';

/** Un PDF con una foto y otra imagen sin pérdida, como los de un escáner. */
async function scan(page: Page) {
  const document = await PDFDocument.create();
  const [photo, picture] = [await image(page, 'a', [1800, 1200]), await image(page, 'b', [600, 900], 'image/png')];
  document.addPage([400, 300]).drawImage(await document.embedJpg(photo.buffer), { x: 0, y: 0, width: 400, height: 267 });
  document.addPage([300, 400]).drawImage(await document.embedPng(picture.buffer), { x: 0, y: 0, width: 267, height: 400 });
  return { name: 'escaneo.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await document.save()) };
}

test('reduce las imágenes, más cuanto más se pide', async ({ page }) => {
  await page.goto('/comprimir-pdf/');
  const original = await scan(page);
  await page.setInputFiles(input, original);
  const sizes = [original.buffer.length];
  for (const strength of ['Poco', 'Mucho']) {
    await page.getByRole('radio', { name: strength }).check();
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Comprimir y descargar' }).click();
    expect((await event).suggestedFilename()).toBe('escaneo-comprimido.pdf');
    const bytes = await readFile(await (await event).path());
    sizes.push(bytes.length);
    await expect(page.getByText(/PDF comprimido: pesa un \d+\s?% menos/)).toBeVisible();
    if (strength === 'Poco') continue;

    const document = await PDFDocument.load(bytes);
    expect(document.getPageCount()).toBe(2);
    const images = document.context.enumerateIndirectObjects().flatMap(([, item]) => (item instanceof PDFRawStream && item.dict.has(PDFName.of('Width')) ? [item.dict] : []));
    expect(images.map((dict) => dict.lookup(PDFName.of('Width'), PDFNumber).asNumber()).sort()).toEqual([1100, 600]);
    expect(images.map((dict) => String(dict.get(PDFName.of('Filter'))))).toEqual(['/DCTDecode', '/DCTDecode']);
  }
  expect(sizes[1]).toBeLessThan(sizes[0]!);
  expect(sizes[2]).toBeLessThan(sizes[1]! / 2);
});

test('dice cuándo no merece la pena', async ({ page }) => {
  await page.goto('/comprimir-pdf/');
  await page.setInputFiles(input, await pdf('texto.pdf', [100]));
  await page.getByRole('button', { name: 'Comprimir y descargar' }).click();
  await expect(page.getByRole('alert')).toContainText('ya está muy ajustado');
});
