import { expect } from '@playwright/test';
import { openMenu, pdf, test } from '../../e2e/helpers';

test('recientes muestra las últimas herramientas usadas y se puede borrar', async ({ page }) => {
  await page.goto('/es/recientes/');
  await expect(page.getByText('Todavía no has usado ninguna herramienta')).toBeVisible();

  for (const path of ['/es/unir-pdf/', '/es/convertir-colores/', '/merge-pdf/']) await page.goto(path);
  await page.goto('/es/');
  await openMenu(page);
  await page.getByRole('link', { name: 'Recientes' }).click();
  await expect(page).toHaveURL('/es/recientes/');
  const names = page.locator('.catalog strong');
  await expect(names).toHaveText(['Unir PDF', 'Convertir colores']);

  await page.getByRole('link', { name: 'Convertir colores' }).click();
  await expect(page).toHaveURL('/es/convertir-colores/');
  await page.goBack();
  await expect(names).toHaveText(['Convertir colores', 'Unir PDF']);

  await page.getByRole('button', { name: 'Borrar recientes' }).click();
  await expect(page.getByText('Todavía no has usado ninguna herramienta')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Todavía no has usado ninguna herramienta')).toBeVisible();
});

test('también cuenta la herramienta abierta con un archivo desde la portada', async ({ page }) => {
  await page.goto('/es/');
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByRole('heading', { name: 'Unir PDF' })).toBeVisible();
  await openMenu(page);
  await page.getByRole('link', { name: 'Recientes' }).click();
  await expect(page.locator('.catalog strong')).toHaveText(['Unir PDF']);
});
