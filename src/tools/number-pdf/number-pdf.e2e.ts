import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { formPdf, pdf, test } from '../../../e2e/helpers';

// Las opciones se mueven solas a la vista en móvil: sin animación, el toque no falla.
test.use({ contextOptions: { reducedMotion: 'reduce' } });

const input = 'input[type=file]';

/** El nombre del archivo y lo que se lee en cada página, sin el nombre que ya traía. */
async function numbered(page: Page) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar PDF' }).click();
  const document = await getDocument({ data: new Uint8Array(await readFile(await (await event).path())), verbosity: 0 }).promise;
  const labels: string[] = [];
  for (let index = 1; index <= document.numPages; index++) {
    const { items } = await (await document.getPage(index)).getTextContent();
    labels.push(items.map((item) => ('str' in item ? item.str : '')).filter((text) => text.trim() && text !== 'informe.pdf').join(' '));
  }
  return { name: (await event).suggestedFilename(), labels };
}

test.beforeEach(async ({ page }) => {
  await page.goto('/es/numerar-pdf/');
  await page.setInputFiles(input, await pdf('informe.pdf', [300, 300, 300, 300]));
});

test('numera todas las páginas y descarga el PDF', async ({ page }) => {
  await expect(page.getByRole('radio', { name: 'Abajo al centro' })).toBeChecked();
  expect(await numbered(page)).toEqual({ name: 'informe-numerado.pdf', labels: ['1', '2', '3', '4'] });
  await expect(page.getByText('PDF numerado')).toBeVisible();
  // Al cambiar algo, lo ya creado deja de valer.
  await page.getByRole('radio', { name: 'Arriba a la derecha' }).check();
  await expect(page.getByText('PDF numerado')).toHaveCount(0);
});

test('numera al revés: la última página lleva el 1', async ({ page }) => {
  await page.getByRole('radio', { name: 'Del 4 al 1' }).check();
  await expect(page.locator('.number-text')).toHaveText('4');
  expect((await numbered(page)).labels).toEqual(['4', '3', '2', '1']);

  // También desde otro número, sin que se acaben antes que las páginas.
  const first = page.getByLabel('Primer número');
  await expect(first).toHaveValue('4');
  await first.fill('2');
  await expect(page.getByText('Escribe un número entero del 3 al 9999.')).toBeVisible();
  await first.fill('50');
  await page.getByRole('radio', { name: 'Página 50 de 50' }).check();
  expect((await numbered(page)).labels).toEqual(['Página 50 de 50', 'Página 49 de 50', 'Página 48 de 50', 'Página 47 de 50']);
  // Al volver a invertir, son los mismos números.
  await page.getByRole('radio', { name: 'Del 47 al 50' }).check();
  await expect(first).toHaveValue('47');
});

test('se salta la portada y muestra dónde empieza', async ({ page }) => {
  await page.getByLabel('Desde la página').fill('2');
  await expect(page.getByText('Página 2 / 4')).toBeVisible();
  await page.getByRole('radio', { name: '1 / 3', exact: true }).check();
  await expect(page.locator('.number-text')).toHaveText('1 / 3');
  await page.getByRole('button', { name: 'Página anterior' }).click();
  await expect(page.getByText('Esta página queda sin número.')).toBeVisible();
  expect((await numbered(page)).labels).toEqual(['', '1 / 3', '2 / 3', '3 / 3']);
});

test('dice qué corregir si una página o un número no valen', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Descargar PDF' });
  await page.getByLabel('Desde la página').fill('5');
  await expect(page.getByText('Escribe una página del 1 al 4.')).toBeVisible();
  await expect(save).toBeDisabled();
  await page.getByLabel('Desde la página').fill('4');
  await page.getByLabel('Primer número').fill('-1');
  await expect(page.getByText('Escribe un número entero del 0 al 9999.')).toBeVisible();
  await expect(save).toBeDisabled();
  await page.getByLabel('Primer número').fill('0');
  expect((await numbered(page)).labels).toEqual(['', '', '', '0']);
});

test('no avisa de los campos rellenables, porque los conserva', async ({ page }) => {
  await page.setInputFiles(input, await formPdf('ficha.pdf'));
  await expect(page.getByText('ficha.pdf')).toBeVisible();
  await expect(page.getByText('campos rellenables')).toHaveCount(0);
});
