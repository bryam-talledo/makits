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
  for (const label of ['Mayúsculas', 'Minúsculas', 'Símbolos']) await page.getByLabel(label, { exact: true }).uncheck();
  await expect(page.locator(value)).toHaveText(/^\d{24}$/);

  await page.getByRole('button', { name: 'Copiar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await page.locator(value).textContent());

  await page.getByLabel('Números', { exact: true }).uncheck();
  await expect(page.getByText('Elige al menos un tipo de carácter')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copiar', exact: true })).toBeDisabled();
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

test('respeta los mínimos y no deja pedir más de lo que cabe', async ({ page }) => {
  await page.goto('/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByLabel('Largo').fill('8');
  const more = page.getByRole('button', { name: 'Mínimo de números: uno más' });
  for (let i = 0; i < 4; i++) await more.click();
  await expect(more).toBeDisabled();
  await expect(page.locator(value)).toHaveText(/^(?=(\D*\d){5}\D*$)\S{8}$/);
  await page.getByLabel('Símbolos', { exact: true }).uncheck();
  await expect(page.getByText('Mínimo de símbolos')).toHaveCount(0);
  await expect(more).toBeEnabled();
});

test('el historial guarda las usadas, ocultas, y se puede borrar o desactivar', async ({ page }) => {
  await page.goto('/generar-contrasenas/', { waitUntil: 'networkidle' });
  const rows = page.locator('.password-history li');
  await page.getByLabel('Largo').fill('20');
  await expect(rows).toHaveCount(0);
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  const latest = (await page.locator(value).textContent())!;
  await expect(rows).toHaveCount(2);

  await page.reload();
  await expect(rows).toHaveCount(2);
  await expect(page.locator('.password-history')).not.toContainText(latest);
  await rows.first().getByRole('button', { name: 'Mostrar contraseña' }).click();
  await expect(rows.first()).toContainText(latest);

  await page.getByRole('button', { name: 'Borrar historial' }).click();
  await page.getByRole('button', { name: 'Toca otra vez para borrar' }).click();
  await expect(rows).toHaveCount(0);

  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(rows).toHaveCount(1);
  await page.getByLabel('Guardar historial en este navegador').uncheck();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(rows).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('makits-password-history'))).toBe('{"enabled":false,"items":[]}');
});
