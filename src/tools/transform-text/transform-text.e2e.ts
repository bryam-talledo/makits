import { expect, test } from '@playwright/test';

test('transforma mientras se escribe, copia el resultado y se puede borrar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/transformar-texto/', { waitUntil: 'networkidle' });
  const text = page.getByLabel('Tu texto');
  const result = page.getByLabel('Resultado');
  await text.fill('  Fecha   de pago \nNúmero de teléfono');
  await expect(result).toHaveValue('Fecha de pago\nNúmero de teléfono');

  await page.getByLabel('MAYÚSCULAS').check();
  await expect(result).toHaveValue('FECHA DE PAGO\nNÚMERO DE TELÉFONO');
  await page.getByLabel('Quitar todos').check();
  await expect(result).toHaveValue('FECHADEPAGO\nNÚMERODETELÉFONO');

  await page.getByLabel('snake_case').check();
  await expect(result).toHaveValue('fecha_de_pago\nnumero_de_telefono');
  await expect(page.getByLabel('Quitar todos')).toBeDisabled();

  await page.getByRole('button', { name: 'Copiar resultado' }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('fecha_de_pago\nnumero_de_telefono');
  await page.getByLabel('camelCase').check();
  await expect(page.getByRole('button', { name: 'Copiar resultado' })).toBeVisible();

  await page.getByRole('button', { name: 'Borrar texto' }).click();
  await expect(result).toHaveValue('');
  await expect(text).toBeFocused();
});

test('recuerda el formato, pero no el texto', async ({ page }) => {
  await page.goto('/transformar-texto/', { waitUntil: 'networkidle' });
  await page.getByLabel('Tu texto').fill('hola');
  await page.getByLabel('PascalCase').check();
  await page.goto('/contar-palabras/');
  await page.goto('/transformar-texto/', { waitUntil: 'networkidle' });
  await expect(page.getByLabel('PascalCase')).toBeChecked();
  await expect(page.getByLabel('Tu texto')).toHaveValue('');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('hola');
});
