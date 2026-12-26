import { expect, type Page } from '@playwright/test';
import { pdf, test, widthsOf } from '../../../e2e/helpers';

async function open(page: Page) {
  await page.goto('/es/ordenar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('tesis.pdf', [101, 102, 103, 104]));
  await expect(page.locator('.pdf-pages li')).toHaveCount(4);
}
const labels = (page: Page) => page.locator('.organize-row span');

test('mueve páginas con flechas o escribiendo la posición, quita y descarga', async ({ page }) => {
  await open(page);
  const save = page.getByRole('button', { name: 'Descargar PDF' });
  await expect(save).toBeDisabled();

  await page.getByRole('button', { name: 'Mover la página 1 hacia adelante' }).click();
  await expect(labels(page)).toHaveText(['Página 2', 'Página 1', 'Página 3', 'Página 4']);
  await expect(page.getByRole('button', { name: 'Mover la página 1 hacia adelante' })).toBeFocused();

  const position = page.getByLabel('Posición de la página 4');
  await position.fill('1');
  await position.press('Enter');
  await expect(labels(page)).toHaveText(['Página 4', 'Página 2', 'Página 1', 'Página 3']);
  await expect(position).toBeFocused();
  await expect(position).toHaveValue('1');

  await page.getByRole('button', { name: 'Quitar la página 2' }).click();
  const download = page.waitForEvent('download');
  await save.click();
  expect((await download).suggestedFilename()).toBe('tesis-ordenado.pdf');
  expect(await widthsOf(await download)).toEqual([104, 101, 103]);

  await page.getByRole('button', { name: 'Restablecer' }).click();
  await expect(labels(page)).toHaveText(['Página 1', 'Página 2', 'Página 3', 'Página 4']);
});

test('se puede arrastrar una página a otra posición', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrastrar es para ratón; en móvil están las flechas y la posición');
  await open(page);
  const cards = page.locator('.pdf-pages li');
  await cards.nth(3).locator('.pdf-thumb').dragTo(cards.nth(0).locator('.pdf-thumb'));
  await expect(labels(page)).toHaveText(['Página 4', 'Página 1', 'Página 2', 'Página 3']);
});

test('funciona sin conexión después de abrir la página, con miniaturas', async ({ page, context }) => {
  await page.goto('/es/ordenar-pdf/', { waitUntil: 'networkidle' });
  await context.setOffline(true);
  await page.setInputFiles('input[type=file]', await pdf('tesis.pdf', [101, 102]));
  await expect(page.locator('.pdf-thumb img')).toHaveCount(2);
});

test('sin páginas no hay nada que descargar, y se pueden recuperar', async ({ page }) => {
  await open(page);
  // En los extremos, la flecha no hace nada.
  const first = page.getByRole('button', { name: 'Mover la página 1 hacia atrás' });
  await expect(first).toHaveAttribute('aria-disabled', 'true');
  await first.dispatchEvent('click');
  await expect(labels(page)).toHaveText(['Página 1', 'Página 2', 'Página 3', 'Página 4']);

  for (const number of [1, 2, 3, 4]) await page.getByRole('button', { name: `Quitar la página ${number}` }).click();
  await expect(page.getByText('Quitaste todas las páginas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Descargar PDF' })).toBeDisabled();
  await page.getByRole('button', { name: 'Restablecer' }).click();
  await expect(labels(page)).toHaveCount(4);
});
