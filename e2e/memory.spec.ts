import { expect, test } from '@playwright/test';

test('cada herramienta recuerda sus opciones y se pueden borrar todas', async ({ page }) => {
  await page.goto('/datos-de-prueba/', { waitUntil: 'networkidle' });
  await page.getByLabel('JSON').check();
  await page.getByLabel('Cantidad de personas').fill('25');
  await page.goto('/convertir-colores/', { waitUntil: 'networkidle' });
  await page.getByLabel('O escribe su código').fill('#ff0000');
  await page.goto('/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByLabel('Largo').fill('30');

  await page.goto('/datos-de-prueba/');
  await expect(page.getByLabel('JSON')).toBeChecked();
  await expect(page.getByLabel('Cantidad de personas')).toHaveValue('25');
  await page.goto('/convertir-colores/');
  await expect(page.getByLabel('Elige un color')).toHaveValue('#ff0000');
  await page.goto('/generar-contrasenas/');
  await expect(page.locator('.password-value')).toHaveText(/^\S{30}$/);

  await page.goto('/configuracion/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Borrar todo lo guardado' }).click();
  expect(await page.evaluate(() => localStorage.length)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Toca otra vez para borrar' }).click();
  await expect(page.getByText('Makits ya no recuerda nada')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('funciona aunque el navegador bloquee el almacenamiento', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('bloqueado'); } }),
  );
  await page.goto('/generar-contrasenas/');
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(page.locator('.password-history li')).toHaveCount(1);
  await page.getByRole('switch', { name: 'Modo oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
});
