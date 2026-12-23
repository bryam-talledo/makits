import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { unzipSync } from 'fflate';
import { PDFDocument } from '@cantoo/pdf-lib';
import { pdf, widthsOf } from '../../../e2e/helpers';

const picker = 'input[type=file]';

test('separa las páginas tocadas o escritas en un solo PDF', async ({ page }) => {
  await page.goto('/separar-pdf/');
  await page.setInputFiles(picker, await pdf('tesis.pdf', [101, 102, 103, 104, 105]));
  await expect(page.locator('.pdf-thumb img')).toHaveCount(5);
  for (const number of [1, 2, 5]) await page.getByRole('button', { name: `Página ${number}` }).click();
  await expect(page.getByLabel('Páginas', { exact: true })).toHaveValue('1-2, 5');
  await expect(page.getByText('3 páginas elegidas')).toBeVisible();

  let download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Separar y descargar' }).click();
  expect((await download).suggestedFilename()).toBe('tesis-separado.pdf');
  expect(await widthsOf(await download)).toEqual([101, 102, 105]);
  await expect(page.getByText('PDF listo')).toBeVisible();

  await page.getByLabel('Páginas', { exact: true }).fill('4, 1');
  await expect(page.getByRole('button', { name: 'Página 4' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('PDF listo')).toHaveCount(0);
  download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Separar y descargar' }).click();
  expect(await widthsOf(await download)).toEqual([104, 101]);
});

test('separa en varios PDF dentro de un ZIP', async ({ page }) => {
  await page.goto('/separar-pdf/');
  await page.setInputFiles(picker, await pdf('tesis.pdf', [101, 102, 103, 104, 105]));
  await page.getByLabel('Páginas', { exact: true }).fill('1-2, 3-5');
  await page.getByLabel('Un PDF por grupo').check();
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Separar en 2 PDF' }).click();
  const download = await event;
  expect(download.suggestedFilename()).toBe('tesis-separado.zip');
  const files = unzipSync(await readFile(await download.path()));
  expect(Object.keys(files)).toEqual(['tesis-separado-1-2.pdf', 'tesis-separado-3-5.pdf']);
  expect((await PDFDocument.load(files['tesis-separado-3-5.pdf']!)).getPages().map((item) => item.getWidth())).toEqual([103, 104, 105]);
  await page.getByLabel('Un PDF por página').check();
  await expect(page.getByRole('button', { name: 'Separar en 5 PDF' })).toBeEnabled();
});

test('avisa si una página no existe o el PDF no se puede abrir', async ({ page }) => {
  await page.goto('/separar-pdf/');
  await page.setInputFiles(picker, await pdf('privado.pdf', [100], 'clave'));
  await expect(page.getByText('Está protegido con contraseña')).toBeVisible();
  await page.setInputFiles(picker, await pdf('tesis.pdf', [101, 102]));
  await page.getByLabel('Páginas', { exact: true }).fill('1-3');
  await expect(page.getByText('Escribe páginas del 1 al 2')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Separar y descargar' })).toBeDisabled();
});
