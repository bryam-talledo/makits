import { expect, test } from '@playwright/test';
import { drop } from '../../../e2e/helpers';

test('cuenta mientras se escribe y se puede borrar', async ({ page }) => {
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  const text = page.getByLabel('Tu texto');
  await text.fill('Hola Perú. ¿Qué tal?');
  await expect(page.locator('.counter-stats dd')).toHaveText(['4', '20', '17', '2', '1', '< 1 min']);
  await page.getByRole('button', { name: 'Borrar texto' }).click();
  await expect(text).toHaveValue('');
  await expect(page.locator('.counter-main dd')).toHaveText('0');
});

test('muestra las palabras más repetidas y el tiempo de lectura', async ({ page }) => {
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  const list = page.getByRole('region', { name: 'Palabras más repetidas' });
  await expect(list).toHaveCount(0);
  await page.getByLabel('Tu texto').fill('El maki de atún y el maki de palta. '.repeat(60));
  await expect(list.getByRole('listitem')).toHaveText(['maki120', 'atún60', 'palta60']);
  await expect(page.locator('.counter-stats div', { hasText: 'Lectura' })).toContainText('2 min');
  await page.getByRole('button', { name: 'Borrar texto' }).click();
  await expect(list).toHaveCount(0);
});

test('el total de palabras sigue a la vista al bajar por un texto largo', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo aplica a pantallas táctiles');
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  await page.getByLabel('Tu texto').fill('palabra\n'.repeat(80));
  await page.getByRole('button', { name: 'Borrar texto' }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 250);
  await expect(page.locator('.counter-main dd')).toHaveText('80');
  await expect(page.locator('.counter-main')).toBeInViewport({ ratio: 1 });
});

test('abre archivos de texto y explica por qué rechaza los demás', async ({ page }) => {
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  const text = page.getByLabel('Tu texto');
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Abrir un .txt' }).click();
  await (await chooser).setFiles({ name: 'nota.md', mimeType: '', buffer: Buffer.from('# Hola Perú') });
  await expect(text).toHaveValue('# Hola Perú');

  const counter = page.locator('.counter');
  await drop(counter, [{ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('x') }]);
  await expect(page.getByRole('alert')).toContainText('Ese archivo no es de texto');
  await page.setInputFiles('input[type=file]', { name: 'enorme.txt', mimeType: 'text/plain', buffer: Buffer.alloc(5 * 1024 ** 2 + 1, 'a') });
  await expect(page.getByRole('alert')).toContainText('El archivo pasa de 5 MB');
  // Un archivo rechazado no borra lo que ya había.
  await expect(text).toHaveValue('# Hola Perú');

  await drop(counter, [{ name: 'otra.txt', mimeType: 'text/plain', buffer: Buffer.from('uno dos tres') }]);
  await expect(page.locator('.counter-main dd')).toHaveText('3');
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('también cuenta un texto muy largo', async ({ page }) => {
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  await page.getByLabel('Tu texto').fill('palabra '.repeat(10_000));
  await expect(page.locator('.counter-main dd')).toHaveText('10,000');
});
