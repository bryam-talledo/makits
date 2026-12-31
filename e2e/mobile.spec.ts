import { expect } from '@playwright/test';
import { localeNames, locales } from '../src/shared/i18n';
import { openFiles, pagesIn, pdf, test } from './helpers';

test.beforeEach(({ isMobile }) => test.skip(!isMobile, 'solo aplica a pantallas táctiles'));

for (const width of [320, 390]) {
  test(`a ${width} px la acción principal está a mano sin bajar la página`, async ({ page }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto('/es/datos-de-prueba/');
    await expect(page.getByRole('button', { name: 'Descargar CSV' })).toBeInViewport({ ratio: 1 });

    await page.goto('/es/unir-pdf/');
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
}

const longName = `${'nombre-larguisimo'.repeat(8)}.pdf`;

// Cada idioma por separado: los textos tienen otro largo, y así las pruebas corren a la vez.
for (const locale of locales) {
  test(`en ${localeNames[locale]} todo lo que se toca mide al menos 44 px y nada se desborda`, async ({ page }) => {
    // Recorre todas las páginas del idioma: con cuatro a la vez en GitHub roza los 30 s de una prueba normal.
    test.slow();
    for (const path of pagesIn(locale)) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await openFiles(page, path, [await pdf(longName, [100, 200, 300]), await pdf('b.pdf', [1])]);
      for (const width of [320, 390, 768, 1280]) {
        await page.setViewportSize({ width, height: 640 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${path} a ${width}`).toBeLessThanOrEqual(0);
        if (width > 390) continue;
        const small = await page.evaluate(() =>
          [...document.querySelectorAll('a, button, summary, textarea, input[type=number], input[type=search], input[type=text], input[type=range], input[type=color], label:has(input)')]
            .filter((element) => element.checkVisibility() && element.getBoundingClientRect().height < 44)
            .map((element) => element.outerHTML),
        );
        expect(small, `${path} a ${width}`).toEqual([]);
      }
    }
  });
}
