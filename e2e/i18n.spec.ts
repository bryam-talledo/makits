import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { localeNames, locales, type Locale } from '../src/shared/i18n';
import site from '../package.json' with { type: 'json' };
import { chooseLanguage, openMenu, pagesIn, pdf, test } from './helpers';

for (const [index, path] of pagesIn('es').entries()) {
  test(`el selector lleva a la misma página en cada idioma: ${path}`, async ({ page }) => {
    await page.goto(path);
    for (const locale of [...locales.filter((item) => item !== 'es'), 'es'] as Locale[]) {
      await chooseLanguage(page, localeNames[locale]);
      await expect(page).toHaveURL(pagesIn(locale)[index]!);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('.picker [aria-current]').first()).toHaveText(localeNames[locale]);
    }
  });
}

test('el pie dice la versión publicada, en el idioma de la página', async ({ page }) => {
  await page.goto('/es/');
  await expect(page.getByRole('contentinfo')).toContainText(`Versión ${site.version}`);
  await page.goto('/merge-pdf/');
  await expect(page.getByRole('contentinfo')).toContainText(`Version ${site.version}`);
});

test('el idioma elegido se mantiene al retroceder, avanzar y volver otro día', async ({ page, context }) => {
  await page.goto('/es/');
  await page.getByRole('link', { name: 'Unir PDF' }).click();
  await expect(page).toHaveURL('/es/unir-pdf/');
  await chooseLanguage(page, 'English');
  await expect(page).toHaveURL('/merge-pdf/');

  // Un solo paso atrás: el cambio de idioma no cuenta como página visitada.
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goForward();
  await expect(page).toHaveURL('/merge-pdf/');

  const other = await context.newPage();
  await other.goto('/es/');
  await expect(other).toHaveURL('/');
  await chooseLanguage(other, 'Español');
  await expect(other).toHaveURL('/es/');
  await other.goto('/word-counter/');
  await expect(other).toHaveURL('/es/contar-palabras/');
});

test('Configuración vuelve en el idioma elegido después en la portada', async ({ page }) => {
  await page.goto('/es/configuracion/');
  await page.locator('header a[href="/es/"]:visible').first().click();
  await expect(page).toHaveURL('/es/');
  await chooseLanguage(page, 'English');
  await expect(page).toHaveURL('/');
  await page.goBack();
  await expect(page).toHaveURL('/settings/');
});

test('una página que el navegador guardó viva también cambia de idioma al volver', async ({ page }) => {
  await page.goto('/es/configuracion/');
  // Playwright desactiva esa caché: se imita el aviso que da el navegador al restaurarla.
  await page.evaluate(() => {
    localStorage.setItem('makits-language', '"en"');
    dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true }));
  });
  await expect(page).toHaveURL('/settings/');
});

test('sin haber elegido, manda el idioma de la dirección', async ({ page }) => {
  await page.goto('/fr/');
  await expect(page).toHaveURL('/fr/');
  await page.goto('/merge-pdf/');
  await expect(page).toHaveURL('/merge-pdf/');
});

test('la lista de idiomas se usa con teclado y se cierra sola', async ({ page }) => {
  await page.goto('/es/configuracion/', { waitUntil: 'networkidle' });
  const picker = page.locator('.settings .picker');
  const list = picker.getByRole('list');
  await picker.locator('summary').focus();
  await page.keyboard.press('ArrowDown');
  await expect(picker.getByRole('link', { name: 'Español' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(picker.getByRole('link', { name: 'English' })).toBeFocused();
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
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/settings/');
  await expect(list).toBeHidden();
});

for (const path of ['/es/', '/es/configuracion/']) {
  test(`la lista de idiomas cabe entera en la pantalla: ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path, { waitUntil: 'networkidle' });
    if (path === '/es/') await openMenu(page);
    const picker = page.locator('.picker:visible');
    await picker.locator('summary').click();
    await expect(picker.getByRole('list')).toBeVisible();
    for (const link of await picker.getByRole('link').all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    const box = (await picker.getByRole('list').boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(0);
    if (path === '/es/') expect(box.y + box.height).toBeLessThanOrEqual(640);
  });
}

test('en inglés, el listado busca, filtra y no sale del idioma', async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
  await page.goto('/?type=pdf', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: 'PDF 9' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: `All ${total}` }).click();
  await page.getByRole('searchbox', { name: 'Search tools' }).fill('sentences');
  await page.getByRole('link', { name: 'Word counter' }).click();
  await expect(page).toHaveURL('/word-counter/');
  await page.getByRole('link', { name: 'Back to the tools' }).click();
  await expect(page).toHaveURL('/#tools');
  await expect(page.getByRole('heading', { name: 'Tools', exact: true })).toBeInViewport();
});

test('en inglés, los archivos descargados también van en inglés', async ({ page }) => {
  await page.goto('/test-data/', { waitUntil: 'networkidle' });
  let event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const csv = await event;
  expect(csv.suggestedFilename()).toBe('test-data.csv');
  expect((await readFile(await csv.path(), 'utf8')).split('\r\n')[0]).toBe('\uFEFFfirst_name,last_name,email,phone,ssn');

  await page.goto('/');
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByText('The final PDF will have 2 pages')).toBeVisible();
  event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Merge and download' }).click();
  expect((await event).suggestedFilename()).toBe('a-merged.pdf');
});

for (const { browser: languages, home } of [
  { browser: 'es-PE', home: '/es/' },
  { browser: 'en-US', home: '/' },
  { browser: 'pt-BR', home: '/pt/' },
  { browser: 'ja-JP', home: '/' },
]) {
  test.describe(`con el navegador en ${languages}`, () => {
    test.use({ locale: languages });
    test(`la primera visita a la portada abre ${home}`, async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL(home);
      expect(await page.evaluate(() => localStorage.getItem('makits-language'))).toBeNull();
      // Escribir la dirección otra vez en la misma pestaña da lo mismo.
      await page.goto('/');
      await expect(page).toHaveURL(home);
    });
  });
}

test.describe('con el navegador en alemán', () => {
  test.use({ locale: 'de-DE' });

  test('lo elegido pesa más que el idioma del navegador', async ({ page, context }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/de/');
    await chooseLanguage(page, 'Español');
    await expect(page).toHaveURL('/es/');
    const other = await context.newPage();
    await other.goto('/');
    await other.waitForLoadState('networkidle');
    await expect(other).toHaveURL('/es/');
  });

  test('un enlace compartido abre en su idioma, y también la portada desde ahí', async ({ page, context }) => {
    await page.goto('/merge-pdf/');
    await expect(page).toHaveURL('/merge-pdf/');
    await page.locator('header a[href="/"]:visible').first().click();
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/');
    const other = await context.newPage();
    await other.goto('/?type=pdf', { waitUntil: 'networkidle' });
    await expect(other).toHaveURL('/?type=pdf');
  });
});

test('las direcciones de antes llevan a la misma página, con lo que traían detrás', async ({ page }) => {
  for (const [before, now] of [
    ['/unir-pdf/', '/es/unir-pdf/'],
    ['/unir-pdf', '/es/unir-pdf/'],
    ['/en/merge-pdf/', '/merge-pdf/'],
    ['/en/?type=pdf', '/?type=pdf'],
    ['/?tipo=pdf', '/es/?tipo=pdf'],
  ] as const) {
    await page.goto(before);
    await expect(page).toHaveURL(now);
  }
});
