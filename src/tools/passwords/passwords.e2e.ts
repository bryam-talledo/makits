import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const value = '.password-value';

test('genera, cambia con las opciones y copia lo que muestra', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/generar-contrasenas/');
  await expect(page.locator(value)).toHaveText(/^\S{16}$/);

  const first = await page.locator(value).textContent();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(page.locator(value)).not.toHaveText(first!);

  await page.getByLabel('Largo').fill('24');
  for (const label of ['Mayúsculas', 'Minúsculas', 'Símbolos']) await page.getByLabel(label).uncheck();
  await expect(page.locator(value)).toHaveText(/^\d{24}$/);

  await page.getByRole('button', { name: 'Copiar' }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await page.locator(value).textContent());

  await page.getByLabel('Números').uncheck();
  await expect(page.getByText('Elige al menos un tipo de carácter')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copiar' })).toBeDisabled();
});

test('la página publicada no trae ninguna contraseña escrita', async () => {
  const html = await readFile('dist/generar-contrasenas/index.html', 'utf8');
  expect(html).toMatch(/class="password-value"[^>]*><\/p>/);
});

test('la contraseña más larga no mueve los controles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/generar-contrasenas/');
  await expect(page.locator(value)).not.toBeEmpty();
  const before = await page.locator(value).evaluate((element) => element.clientHeight);
  await page.getByLabel('Largo').fill('64');
  await expect(page.locator(value)).toHaveText(/^\S{64}$/);
  expect(await page.locator(value).evaluate((element) => element.clientHeight)).toBe(before);
});
