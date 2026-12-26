import { expect } from '@playwright/test';
import { test } from './helpers';

test('en el celular, el menú lateral reúne todo y se puede cerrar de tres formas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
  const open = page.getByRole('button', { name: 'Abrir menú' });
  const menu = page.getByRole('dialog', { name: 'Menú' });
  await expect(page.getByRole('link', { name: 'Recientes' })).toBeHidden();

  await open.click();
  for (const name of ['Herramientas', 'Recientes', 'Configuración']) await expect(menu.getByRole('link', { name })).toBeVisible();
  await expect(menu.getByRole('switch', { name: 'Modo oscuro' })).toBeVisible();
  await expect(menu.locator('.picker')).toBeVisible();

  // Escape cierra primero la lista de idiomas y después el menú.
  await menu.locator('summary').click();
  await page.keyboard.press('Escape');
  await expect(menu.locator('.picker ul')).toBeHidden();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await menu.getByRole('button', { name: 'Cerrar menú' }).click();
  await expect(menu).toBeHidden();
  await open.click();
  await page.mouse.click(10, 300);
  await expect(menu).toBeHidden();
});

test('en iPhone, el idioma también cambia desde el menú lateral de una herramienta', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/merge-pdf/', { waitUntil: 'networkidle' });
  await page.locator('#menu-open').click();
  const picker = page.locator('.menu .picker');
  // Safari no enfoca el enlace que se toca, sino el <dialog> que lo contiene: aquí se imita.
  await picker.locator('ul').evaluate((list) =>
    list.addEventListener('mousedown', (event) => {
      event.preventDefault();
      list.closest('dialog')!.focus();
    }),
  );
  await picker.locator('summary').click();
  // Con el ratón y no con link.click(), que esperaría a que la lista volviera a estar visible.
  const box = (await picker.getByRole('link', { name: 'Español' }).boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page).toHaveURL('/es/unir-pdf/');

  // Tocar otra parte del menú sigue cerrando la lista.
  await page.locator('#menu-open').click();
  await picker.locator('summary').click();
  await page.locator('.menu-head p').click();
  await expect(picker.getByRole('list')).toBeHidden();
});

test('desde la portada, Herramientas cierra el menú y baja al listado', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.goto('/es/', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'Herramientas' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Herramientas' })).toBeInViewport();
});

test('en pantallas grandes todo está en la barra, y en Configuración el idioma sale una sola vez', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/es/');
  await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeHidden();
  await expect(page.locator('.site-header .picker:visible')).toHaveCount(1);
  await expect(page.locator('.site-footer .picker')).toHaveCount(0);
  // El listado ya tiene su botón en la portada: en la barra sobraba.
  await expect(page.getByRole('navigation').getByRole('link')).toHaveText(['Recientes']);
  await page.goto('/es/configuracion/');
  await expect(page.locator('.picker')).toHaveCount(1);
});
