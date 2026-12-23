import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { localeNames, locales, type Locale } from '../src/shared/i18n';
import { pagesIn, pdf } from './helpers';

for (const [index, path] of pagesIn('es').entries()) {
  test(`el selector lleva a la misma página en cada idioma: ${path}`, async ({ page }) => {
    await page.goto(path);
    for (const locale of [...locales.slice(1), 'es'] as Locale[]) {
      await page.locator('.site-footer summary').click();
      await page.locator('.site-footer').getByRole('link', { name: localeNames[locale] }).click();
      await expect(page).toHaveURL(pagesIn(locale)[index]!);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('.site-footer summary')).toHaveText(localeNames[locale]);
      await expect(page.locator('.site-footer [aria-current]')).toHaveText(localeNames[locale]);
    }
  });
}

test('la lista de idiomas se usa con teclado y se cierra sola', async ({ page }) => {
  await page.goto('/configuracion/', { waitUntil: 'networkidle' });
  const picker = page.locator('.settings .picker');
  const list = picker.getByRole('list');
  await picker.locator('summary').focus();
  await page.keyboard.press('ArrowDown');
  await expect(picker.getByRole('link', { name: 'Español' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(picker.getByRole('link', { name: 'Italiano' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(picker.locator('summary')).toBeFocused();

  await picker.locator('summary').click();
  await expect(list).toBeVisible();
  await page.getByRole('heading', { name: 'Configuración' }).click();
  await expect(list).toBeHidden();

  await picker.locator('summary').click();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/en/settings/');
  await page.goBack();
  await expect(list).toBeHidden();
});

for (const path of ['/', '/configuracion/']) {
  test(`la lista de idiomas cabe entera en la pantalla: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path, { waitUntil: 'networkidle' });
    const picker = page.locator('.picker').first();
    await picker.locator('summary').click();
    await expect(picker.getByRole('list')).toBeVisible();
    for (const link of await picker.getByRole('link').all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const box = (await picker.getByRole('list').boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    if (path === '/') expect(box.y + box.height).toBeLessThanOrEqual(640);
  });
}

test('en inglés, el listado busca, filtra y no sale del idioma', async ({ page }) => {
  await page.goto('/en/?type=pdf', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: 'PDF 3' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'All 8' }).click();
  await page.getByRole('searchbox', { name: 'Search tools' }).fill('sentences');
  await page.getByRole('link', { name: 'Word counter' }).click();
  await expect(page).toHaveURL('/en/word-counter/');
  await page.getByRole('link', { name: 'Back to the tools' }).click();
  await expect(page).toHaveURL('/en/#tools');
  await expect(page.getByRole('heading', { name: 'Tools', exact: true })).toBeInViewport();
});

test('en inglés, los archivos descargados también van en inglés', async ({ page }) => {
  await page.goto('/en/test-data/', { waitUntil: 'networkidle' });
  let event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const csv = await event;
  expect(csv.suggestedFilename()).toBe('test-data.csv');
  expect((await readFile(await csv.path(), 'utf8')).split('\r\n')[0]).toBe('\uFEFFfirst_name,last_name,email,phone,dni');

  await page.goto('/en/');
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByText('The final PDF will have 2 pages')).toBeVisible();
  event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Merge and download' }).click();
  expect((await event).suggestedFilename()).toBe('merged.pdf');
});
