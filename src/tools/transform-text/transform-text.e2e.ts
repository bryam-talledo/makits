import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { test } from '../../../e2e/helpers';

test('transforma mientras se escribe, copia el resultado y se puede borrar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/transformar-texto/', { waitUntil: 'networkidle' });
  const text = page.getByLabel('Tu texto');
  const result = page.getByRole('textbox', { name: 'Resultado' });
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

  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar resultado' }).click();
  const file = await event;
  expect(file.suggestedFilename()).toBe('texto-transformado.txt');
  expect(await readFile(await file.path(), 'utf8')).toBe('fechaDePago\nnumeroDeTelefono');

  await page.getByRole('button', { name: 'Borrar texto' }).click();
  await expect(result).toHaveValue('');
  await expect(text).toBeFocused();
});

test('copiar y descargar están encima del resultado y siguen a la vista al elegir un formato', async ({ page }) => {
  await page.goto('/transformar-texto/', { waitUntil: 'networkidle' });
  await page.getByLabel('Tu texto').fill('una línea\n'.repeat(40));
  const result = page.getByRole('textbox', { name: 'Resultado' });
  const buttons = [page.getByRole('button', { name: 'Copiar resultado' }), page.getByRole('button', { name: 'Descargar resultado' })];
  const top = (await result.boundingBox())!.y;
  for (const button of buttons) {
    const box = (await button.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(top);
  }
  await page.getByLabel('dot.case').check();
  for (const button of buttons) await expect(button).toBeInViewport({ ratio: 1 });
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
