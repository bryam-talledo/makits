import { expect, test } from '@playwright/test';
import { pages, pdf } from './helpers';

test.beforeEach(({ isMobile }) => test.skip(!isMobile, 'solo aplica a pantallas táctiles'));

for (const width of [320, 390]) {
  test(`a ${width} px la acción principal está a mano sin bajar la página`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('/datos-de-prueba/');
    await expect(page.getByRole('button', { name: 'Descargar CSV' })).toBeInViewport({ ratio: 1 });

    await page.goto('/unir-pdf/');
    const files = await Promise.all(Array.from({ length: 12 }, (_, i) => pdf(`${i}.pdf`, [100])));
    await page.setInputFiles('input[type=file]', files);
    const merge = page.getByRole('button', { name: 'Unir y descargar' });
    await expect(merge).toBeEnabled();
    await expect(merge).toBeInViewport({ ratio: 1 });

    // El resultado aparece en la misma barra, no fuera de la pantalla.
    const download = page.waitForEvent('download');
    await merge.click();
    await download;
    await expect(page.getByText('PDF unido: 12 páginas')).toBeInViewport({ ratio: 1 });
  });

  test(`a ${width} px todo lo que se toca mide al menos 44 px de alto`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    for (const path of pages.flat()) {
      await page.goto(path);
      if (/-pdf/.test(path)) await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100]));
      if (/ordenar|organize|separar|split/.test(path)) await expect(page.locator('.pdf-pages li')).toHaveCount(1);
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('a, button, textarea, input[type=number], input[type=search], input[type=text], input[type=range], input[type=color], label:has(input)')]
          .filter((element) => element.getBoundingClientRect().height < 44)
          .map((element) => element.outerHTML),
      );
      expect(small, path).toEqual([]);
    }
  });
}

test('ninguna página se desborda a lo ancho', async ({ page }) => {
  for (const path of pages.flat()) {
    await page.goto(path);
    if (/(unir|merge)-pdf/.test(path)) {
      await page.setInputFiles('input[type=file]', [await pdf(`${'nombre-larguisimo'.repeat(8)}.pdf`, [100]), await pdf('b.pdf', [1])]);
      await expect(page.locator('.merge-list li')).toHaveCount(2);
    }
    if (/ordenar|organize|separar|split/.test(path)) {
      await page.setInputFiles('input[type=file]', await pdf(`${'nombre-larguisimo'.repeat(8)}.pdf`, [100, 200, 300]));
      await expect(page.locator('.pdf-pages li')).toHaveCount(3);
    }
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  }
});
