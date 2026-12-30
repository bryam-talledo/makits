import { expect } from '@playwright/test';
import { test } from './helpers';

const sizes = [
  { device: 'móvil', width: 390, home: 36, title: 28, section: 20, name: 18, text: 16 },
  { device: 'tablet', width: 768, home: 48, title: 36, section: 24, name: 20, text: 16 },
  { device: 'escritorio', width: 1280, home: 64, title: 44, section: 28, name: 22, text: 17 },
];

for (const { device, width, home, title, section, name, text } of sizes) {
  test(`tamaños de letra en ${device}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/es/');
    await expect(page.locator('h1')).toHaveCSS('font-size', `${home}px`);
    await expect(page.locator('.tools h2')).toHaveCSS('font-size', `${section}px`);
    // En la portada las tarjetas son compactas: su nombre va al tamaño del texto.
    await expect(page.locator('.catalog strong').first()).toHaveCSS('font-size', `${text}px`);
    await expect(page.getByRole('searchbox')).toHaveCSS('font-size', `${text}px`);
    await page.goto('/es/datos-de-prueba/');
    await expect(page.locator('h1')).toHaveCSS('font-size', `${title}px`);
    await expect(page.locator('.related strong').first()).toHaveCSS('font-size', `${name}px`);
    for (const heading of await page.locator('h2').all()) await expect(heading).toHaveCSS('font-size', `${section}px`);
  });
}
