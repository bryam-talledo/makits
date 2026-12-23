import { expect, test } from '@playwright/test';
import { pdf } from './helpers';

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
    for (const path of ['/', '/unir-pdf/', '/contar-palabras/', '/datos-de-prueba/']) {
      await page.goto(path);
      if (path === '/unir-pdf/') await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100]));
      const small = await page.evaluate(() =>
        [...document.querySelectorAll('a, button, textarea, input[type=number], input[type=search], label:has(input)')]
          .filter((element) => element.getBoundingClientRect().height < 44)
          .map((element) => element.outerHTML),
      );
      expect(small, path).toEqual([]);
    }
  });
}

test('el total de palabras sigue a la vista al bajar por un texto largo', async ({ page }) => {
  await page.goto('/contar-palabras/', { waitUntil: 'networkidle' });
  await page.getByLabel('Tu texto').fill('palabra\n'.repeat(80));
  await page.getByRole('button', { name: 'Borrar texto' }).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 250);
  await expect(page.locator('.counter-main dd')).toHaveText('80');
  await expect(page.locator('.counter-main')).toBeInViewport({ ratio: 1 });
});

test('el filtro elegido queda a la vista al abrir un enlace con tipo', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/?tipo=pdf', { waitUntil: 'networkidle' });
  const chip = page.getByRole('button', { name: 'PDF 1' });
  await chip.scrollIntoViewIfNeeded();
  const box = (await chip.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});
