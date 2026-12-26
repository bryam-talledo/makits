import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';
import { formPdf, pdf, test } from '../../../e2e/helpers';

test('gira una página o todas y descarga el PDF', async ({ page }) => {
  await page.goto('/es/girar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('escaneo.pdf', [100, 200]));
  const save = page.getByRole('button', { name: 'Descargar PDF' });
  await expect(save).toBeDisabled();
  await page.getByRole('button', { name: 'Girar todas' }).click();
  await page.getByRole('button', { name: 'Girar la página 2' }).click();

  const event = page.waitForEvent('download');
  await save.click();
  expect((await event).suggestedFilename()).toBe('escaneo-girado.pdf');
  const document = await PDFDocument.load(await readFile(await (await event).path()));
  expect(document.getPages().map((item) => item.getRotation().angle)).toEqual([90, 180]);

  await expect(page.getByText('PDF listo')).toBeVisible();
  await page.getByRole('button', { name: 'Restablecer' }).click();
  await expect(page.getByText('PDF listo')).toHaveCount(0);
  await expect(save).toBeDisabled();
});

test('no avisa de los campos rellenables, porque los conserva', async ({ page }) => {
  await page.goto('/es/girar-pdf/');
  await page.setInputFiles('input[type=file]', await formPdf('ficha.pdf'));
  await expect(page.getByRole('button', { name: 'Girar la página 1' })).toBeVisible();
  await expect(page.getByText('campos rellenables')).toHaveCount(0);
});
