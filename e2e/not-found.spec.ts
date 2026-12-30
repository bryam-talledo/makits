import { expect } from '@playwright/test';
import { test } from './helpers';
import { texts as catalogTexts } from '../src/catalog/texts';
import { localeNames, locales } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';

for (const locale of locales) {
  test(`en ${localeNames[locale]}, una dirección que no existe lo explica y lleva a las herramientas`, async ({ page }) => {
    const { home, toolsAnchor } = texts[locale];
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    const response = await page.goto(`${home}no-existe/`);
    expect(response!.status()).toBe(404);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(catalogTexts[locale].notFound);
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 640 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `a ${width}`).toBeLessThanOrEqual(0);
    }
    await page.getByRole('link', { name: catalogTexts[locale].action }).click();
    await expect(page).toHaveURL(`${home}#${toolsAnchor}`);
    expect(problems).toEqual([]);
  });
}

test('quien ya eligió un idioma ve el aviso en ese idioma', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('makits-language', '"en"'));
  await page.goto('/no-existe/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(catalogTexts.en.notFound);
});

// Cloudflare no lee las reglas 404 de _redirects: busca un 404.html en la carpeta del idioma.
test('cada idioma tiene su página 404 donde la busca Cloudflare', async ({ request }) => {
  for (const locale of locales) {
    const response = await request.get(`${texts[locale].home}404.html`);
    expect(response.status(), locale).toBe(200);
    expect(await response.text(), locale).toContain(`<html lang="${locale}"`);
  }
});
