import { expect, type Page } from '@playwright/test';
import { test } from '../../e2e/helpers';

const favorites = (page: Page) => page.getByRole('region', { name: 'Favoritos' });
const list = (page: Page) => page.getByRole('region', { name: 'Herramientas' });

test('la estrella agrega y quita favoritos, y se recuerdan en cualquier idioma', async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
  await page.goto('/es/', { waitUntil: 'networkidle' });
  await expect(favorites(page)).toBeHidden();

  await list(page).getByRole('button', { name: 'Agregar Unir PDF a favoritos' }).click();
  await list(page).getByRole('button', { name: 'Agregar Contar palabras a favoritos' }).click();
  await expect(favorites(page).locator('strong')).toHaveText(['Unir PDF', 'Contar palabras']);
  // Siguen en el listado completo
  await expect(list(page).locator('.card')).toHaveCount(total);

  // Viniendo de una página en inglés, la portada sigue en inglés.
  await page.goto('/recent/');
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Favorites' }).locator('strong')).toHaveText(['Merge PDF', 'Word counter']);

  await page.goto('/es/', { waitUntil: 'networkidle' });
  await favorites(page).getByRole('button', { name: 'Quitar Unir PDF de favoritos' }).click();
  await expect(favorites(page).getByRole('button', { name: 'Quitar Contar palabras de favoritos' })).toBeFocused();
  await list(page).getByRole('button', { name: 'Quitar Contar palabras de favoritos' }).click();
  await expect(favorites(page)).toBeHidden();
});

test('marcar un favorito no mueve lo que se está mirando', async ({ page }) => {
  // Sin la entrada de las tarjetas, que las dibuja un instante más abajo mientras aparecen.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const star = list(page).locator('.star').nth(5);
  await star.scrollIntoViewIfNeeded();
  const before = (await star.boundingBox())!.y;
  await star.click();
  await expect(favorites(page)).toBeAttached();
  expect(Math.abs((await star.boundingBox())!.y - before)).toBeLessThan(2);
  await star.click();
  await expect(favorites(page)).toBeHidden();
  expect(Math.abs((await star.boundingBox())!.y - before)).toBeLessThan(2);
});

test('un dato guardado que ya no vale no rompe la portada', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('makits-favorites', '["ya-no-existe", 3, "colors", "colors"]'));
  await page.goto('/es/');
  await expect(favorites(page).locator('strong')).toHaveText(['Convertir colores']);
});

test('lo que se marca en una pestaña aparece en la otra', async ({ page, context }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const other = await context.newPage();
  await other.goto('/es/', { waitUntil: 'networkidle' });
  await list(other).getByRole('button', { name: 'Agregar Unir PDF a favoritos' }).click();
  await expect(favorites(page).locator('strong')).toHaveText(['Unir PDF']);
});

test('al marcar un favorito salen chispas y se borran solas; al quitarlo o con menos movimiento, no', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const star = list(page).getByRole('button', { name: /Unir PDF (a|de) favoritos/ });
  await star.click();
  await expect(star.locator('.spark')).toHaveCount(8);
  await expect(star.locator('.spark')).toHaveCount(0);
  await star.click();
  expect(await star.locator('.spark').count()).toBe(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await star.click();
  await expect(star).toHaveAttribute('data-favorite', 'true');
  expect(await star.locator('.spark').count()).toBe(0);
});
