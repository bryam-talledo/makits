import { expect, test } from '@playwright/test';

test('cuenta mientras se escribe y se puede borrar', async ({ page }) => {
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  const text = page.getByLabel('Tu texto');
  await text.fill('Hola Perú. ¿Qué tal?');
  await expect(page.locator('.counter-stats dd')).toHaveText(['4', '20', '17', '2', '1']);
  await page.getByRole('button', { name: 'Borrar texto' }).click();
  await expect(text).toHaveValue('');
  await expect(page.locator('.counter-main dd')).toHaveText('0');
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
