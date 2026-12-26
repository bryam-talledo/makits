import { expect, type Page } from '@playwright/test';
import { openMenu, test } from './helpers';

const theme = (page: Page) => page.locator('html').getAttribute('data-theme');
/** La barra del navegador debe llevar el mismo color que la cabecera. */
const barMatches = (page: Page) =>
  page.evaluate(() => {
    const probe = document.createElement('i');
    probe.style.color = document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content;
    document.body.append(probe);
    const same = getComputedStyle(probe).color === getComputedStyle(document.querySelector('.site-header')!).backgroundColor;
    probe.remove();
    return same;
  });

test('sin elegir nada sigue al sistema, también si cambia con la página abierta', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/es/');
  expect(await theme(page)).toBe('dark');
  expect(await barMatches(page)).toBe(true);
  await openMenu(page);
  await expect(page.getByRole('switch', { name: 'Modo oscuro' })).toBeChecked();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(29, 25, 40)');

  await page.emulateMedia({ colorScheme: 'light' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  expect(await barMatches(page)).toBe(true);
});

test('el interruptor manda sobre el sistema, y en Configuración se vuelve a él', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/es/');
  const toggle = page.getByRole('switch', { name: 'Modo oscuro' });
  await openMenu(page);
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  expect(await theme(page)).toBe('dark');

  await page.goto('/es/unir-pdf/');
  expect(await theme(page)).toBe('dark');
  await openMenu(page);
  await page.getByRole('link', { name: 'Configuración' }).click();
  await expect(page).toHaveURL('/es/configuracion/');
  await expect(page.getByLabel('Oscuro', { exact: true })).toBeChecked();

  await page.getByLabel('Sistema').check();
  expect(await theme(page)).toBe('light');
  expect(await page.evaluate(() => localStorage.getItem('makits-theme'))).toBeNull();
  await page.emulateMedia({ colorScheme: 'dark' });
  await openMenu(page);
  await expect(toggle).toBeChecked();
});

test('el modo se aplica antes de pintar la página', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (!document.body) return;
      (window as unknown as { atBody?: string }).atBody = document.documentElement.dataset.theme;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto('/es/');
  expect(await page.evaluate(() => (window as unknown as { atBody?: string }).atBody)).toBe('dark');
});

test('el pie enlaza al código en GitHub sin cerrar la herramienta', async ({ page }) => {
  await page.goto('/es/datos-de-prueba/');
  const link = page.getByRole('link', { name: 'Código en GitHub' });
  await expect(link).toHaveAttribute('href', 'https://github.com/bryam-talledo/makits');
  await expect(link).toHaveAttribute('target', '_blank');
});

test('cambiar el modo en una pestaña lo cambia en las demás', async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/es/');
  const other = await context.newPage();
  await other.goto('/es/configuracion/');
  await other.getByLabel('Oscuro', { exact: true }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
