import { chromium, expect, type Locator } from '@playwright/test';
import { localeNames, locales } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';
import { openFiles, pagesIn, pdf, test } from './helpers';

test('con el teclado se salta al contenido sin pasar por la barra', async ({ page }) => {
  await page.goto('/es/contar-palabras/');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await page.keyboard.press('Tab');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Volver a las herramientas' })).toBeFocused();
  // Fuera de ese momento, tocar un hueco de la página no la enfoca.
  await expect(page.locator('main')).not.toHaveAttribute('tabindex');
});

test('saltar al contenido no cierra lo que se abrió en otra herramienta', async ({ page }) => {
  await page.goto('/es/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100]));
  await page.getByRole('button', { name: 'Girar PDF' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Girar PDF' })).toBeVisible();
  await page.getByRole('link', { name: 'Saltar al contenido' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await expect(page).toHaveURL('/es/girar-pdf/');
  await expect(page.getByRole('heading', { level: 1, name: 'Girar PDF' })).toBeVisible();
});

test('con alto contraste se distingue lo elegido', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  const background = (element: Locator) => element.evaluate((node) => getComputedStyle(node).backgroundColor);
  const differ = async (chosen: Locator, other: Locator) => expect(await background(chosen)).not.toBe(await background(other));

  await page.goto('/es/generar-contrasenas/');
  await differ(page.locator('label', { hasText: /^Contraseña$/ }), page.locator('label', { hasText: /^PIN$/ }));
  await page.goto('/es/configuracion/');
  await differ(page.locator('.look', { hasText: 'Sistema' }), page.locator('.look', { hasText: 'Claro' }));
  await page.goto('/es/');
  await differ(page.getByRole('button', { name: /^Todas/ }), page.getByRole('button', { name: /^PDF/ }));

  await page.goto('/es/comparar-textos/');
  await page.getByRole('textbox', { name: 'Texto original' }).fill('hola mundo');
  await page.getByRole('textbox', { name: 'Texto cambiado' }).fill('hola gente');
  await expect(page.locator('.compare-pane ins').first()).toHaveCSS('text-decoration-line', 'underline');
});

// La letra grande se elige en el navegador, no en la página: hace falta abrir uno con ese ajuste.
for (const locale of locales) {
  test(`en ${localeNames[locale]} la página no se sale de lado con la letra al doble`, async ({ baseURL, isMobile }) => {
    test.skip(!isMobile, 'en una computadora sobra sitio');
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--blink-settings=defaultFontSize=32'],
    });
    const page = await browser.newPage({ baseURL, viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true });
    for (const path of pagesIn(locale)) {
      await page.goto(path, { waitUntil: 'networkidle' });
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('32px');
      await openFiles(page, path, [await pdf('a.pdf', [100, 200]), await pdf('b.pdf', [1])]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(390);
    }
    expect(await page.getByRole('link', { name: texts[locale].github }).evaluate((link) => link.getBoundingClientRect().right)).toBeLessThanOrEqual(390);
    await browser.close();
  });
}
