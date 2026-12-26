import { expect } from '@playwright/test';
import { test } from '../../../e2e/helpers';

test('convierte lo que se elige y lo que se escribe', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/es/convertir-colores/', { waitUntil: 'networkidle' });
  const codes = page.locator('.color-codes dd span');
  const code = page.getByLabel('O escribe su código');
  await page.getByLabel('Elige un color').fill('#ff0000');
  await expect(codes).toHaveText(['#ff0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)']);
  await expect(code).toHaveValue('#ff0000');

  await code.fill('hsl(120, 100%, 25%)');
  await expect(codes).toHaveText(['#008000', 'rgb(0, 128, 0)', 'hsl(120, 100%, 25%)']);
  await expect(page.getByLabel('Elige un color')).toHaveValue('#008000');

  await page.getByRole('button', { name: 'Copiar RGB' }).click();
  await expect(page.getByText('RGB copiado')).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('rgb(0, 128, 0)');
});

test('un código sin terminar avisa y conserva el último color', async ({ page }) => {
  await page.goto('/es/convertir-colores/', { waitUntil: 'networkidle' });
  await page.getByLabel('O escribe su código').fill('#c9b3');
  await expect(page.getByText('No reconocemos ese código')).toBeVisible();
  await expect(page.locator('.color-codes dd span').first()).toHaveText('#c9b3f7');
});

test('dice si un texto se lee sobre su fondo, y recuerda el fondo', async ({ page }) => {
  await page.goto('/es/convertir-colores/', { waitUntil: 'networkidle' });
  const contrast = page.getByRole('region', { name: 'Contraste' });
  const sample = contrast.locator('.contrast-sample');
  await page.getByLabel('O escribe su código').fill('#777777');
  await expect(contrast.locator('.contrast-ratio')).toHaveText('4.47 a 1');
  await expect(contrast.locator('dd')).toHaveText(['AA no cumple', 'AAA no cumple', 'AA cumple', 'AAA no cumple', 'AA cumple']);
  await expect(sample).toHaveCSS('color', 'rgb(119, 119, 119)');
  await expect(sample).toHaveCSS('background-color', 'rgb(255, 255, 255)');

  await contrast.getByLabel('Color del fondo').fill('#000');
  await expect(contrast.locator('.contrast-ratio')).toHaveText('4.68 a 1');
  await contrast.getByRole('button', { name: 'Intercambiar' }).click();
  await expect(contrast.getByLabel('Color del texto', { exact: true })).toHaveValue('#000');
  await expect(sample).toHaveCSS('background-color', 'rgb(119, 119, 119)');
  await contrast.getByLabel('Color del texto', { exact: true }).fill('#00');
  await expect(contrast.getByText('No reconocemos ese código')).toBeVisible();

  await page.reload();
  await expect(contrast.getByLabel('Color del fondo')).toHaveValue('#000000');
});
