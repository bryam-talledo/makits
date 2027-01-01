import { expect, type Page } from '@playwright/test';
import { test } from '../../../e2e/helpers';

// También en el proyecto de escritorio se prueba como en una pantalla táctil.
test.use({ hasTouch: true });

const area = (page: Page) => page.getByRole('application', { name: 'Zona para los dedos' });
const circles = (page: Page) => page.locator('.chooser-finger');
const status = (page: Page) => page.locator('.chooser-status');

/** Un navegador de prueba no tiene varios dedos: se mandan los avisos que mandaría la pantalla. */
async function finger(page: Page, type: 'pointerdown' | 'pointerup', id: number) {
  const box = (await area(page).boundingBox())!;
  await area(page).dispatchEvent(type, { pointerId: id, pointerType: 'touch', clientX: box.x + 60 + (id % 2) * 120, clientY: box.y + 80 + id * 60 });
}

test('con varios dedos quietos elige uno y deja el resultado a la vista', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await finger(page, 'pointerdown', 1);
  await expect(status(page)).toHaveText('Falta al menos un dedo más.');
  await finger(page, 'pointerdown', 2);
  await finger(page, 'pointerdown', 3);
  await expect(status(page)).toHaveText(/^Quietos…/);
  await expect(status(page)).toHaveText('¡Te tocó!', { timeout: 10_000 });
  for (const id of [1, 2, 3]) await finger(page, 'pointerup', id);
  await expect(circles(page)).toHaveCount(3);
  await expect(page.locator('.chooser-finger.is-winner')).toHaveCount(1);
  // El color del ganador cubre toda la zona.
  await expect(page.locator('.chooser-flood')).toHaveCount(1);
  // Volver a tocar empieza otra ronda.
  await finger(page, 'pointerdown', 4);
  await expect(circles(page)).toHaveCount(1);
});

test('reparte los dedos en dos equipos', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await page.getByText('Dos equipos').click();
  for (const id of [1, 2, 3, 4]) await finger(page, 'pointerdown', id);
  await expect(status(page)).toHaveText('¡Equipos listos!', { timeout: 10_000 });
  await expect(circles(page).filter({ hasText: '1' })).toHaveCount(2);
  await expect(circles(page).filter({ hasText: '2' })).toHaveCount(2);
});

test('si se levantan los dedos antes de tiempo no elige nada', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await finger(page, 'pointerdown', 1);
  await finger(page, 'pointerdown', 2);
  await finger(page, 'pointerup', 2);
  await finger(page, 'pointerup', 1);
  await expect(circles(page)).toHaveCount(0);
  await expect(status(page)).toHaveText('Pongan un dedo cada uno aquí y no lo levanten.');
});

test('la pantalla completa tapa la ventana y se cierra', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  const open = page.getByRole('button', { name: 'Pantalla completa', exact: true });
  await open.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await open.click();
  const size = () => area(page).evaluate((element) => {
    const { width, height } = element.getBoundingClientRect();
    return [Math.round(width - document.documentElement.clientWidth), Math.round(height - innerHeight)];
  });
  await expect.poll(size).toEqual([0, 0]);
  await finger(page, 'pointerdown', 1);
  await expect(circles(page)).toHaveCount(1);
  await page.getByRole('button', { name: 'Salir de pantalla completa' }).click();
  await expect(page.getByRole('button', { name: 'Salir de pantalla completa' })).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(before);
});

test('el aro de cada dedo se llena y vuelve a empezar si entra otro', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await finger(page, 'pointerdown', 1);
  await expect(page.locator('.chooser-arc.is-filling')).toHaveCount(0);
  await finger(page, 'pointerdown', 2);
  await expect(page.locator('.chooser-arc.is-filling')).toHaveCount(2);
  const elapsed = () => page.locator('.chooser-arc').first().evaluate((arc) => Number(arc.getAnimations()[0]!.currentTime));
  await expect.poll(elapsed).toBeGreaterThan(600);
  await finger(page, 'pointerdown', 3);
  expect(await elapsed()).toBeLessThan(600);
});

test('cada figura late y la del ganador se queda quieta', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await finger(page, 'pointerdown', 1);
  const beating = () => page.locator('.chooser-finger:not(.is-out) .chooser-ring svg').first().evaluate((drawing) => getComputedStyle(drawing).animationName);
  expect(await beating()).toBe('chooser-beat');
  await finger(page, 'pointerdown', 2);
  await expect(status(page)).toHaveText('¡Te tocó!', { timeout: 10_000 });
  expect(await beating()).toBe('none');
});

test('la ruedita cambia la forma y el sonido, y se recuerdan', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/es/elegir-con-el-dedo/');
  const gear = page.getByRole('button', { name: 'Forma y sonido' });
  await gear.click();
  await page.getByText('Estrella').click();
  await page.getByLabel('Con sonido').check();
  await finger(page, 'pointerdown', 1);
  await finger(page, 'pointerdown', 2);
  await expect(status(page)).toHaveText('¡Te tocó!', { timeout: 10_000 });
  await page.reload();
  await gear.click();
  await expect(page.getByLabel('Estrella')).toBeChecked();
  await expect(page.getByLabel('Con sonido')).toBeChecked();
  expect(errors).toEqual([]);
});

test('la burbuja de opciones se cierra al tocar fuera o con Escape', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  const gear = page.getByRole('button', { name: 'Forma y sonido' });
  const bubble = page.getByRole('group', { name: 'Forma y sonido' });
  await gear.click();
  await expect(bubble).toBeVisible();
  await page.getByRole('heading', { level: 1 }).click();
  await expect(bubble).toHaveCount(0);
  await gear.click();
  await page.keyboard.press('Escape');
  await expect(bubble).toHaveCount(0);
  await expect(gear).toBeFocused();
});

test('el resultado se quita solo para no tapar los números', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await page.getByText('Dos equipos').click();
  await finger(page, 'pointerdown', 1);
  await finger(page, 'pointerdown', 2);
  await expect(status(page)).toHaveText('¡Equipos listos!', { timeout: 10_000 });
  await expect(page.locator('.chooser-message')).toHaveCSS('opacity', '0');
});

test('a pantalla completa se cambian el modo y la forma sin salir', async ({ page }) => {
  await page.goto('/es/elegir-con-el-dedo/');
  await page.getByRole('button', { name: 'Pantalla completa', exact: true }).click();
  await page.getByRole('button', { name: 'Forma y sonido' }).click();
  const bubble = page.getByRole('group', { name: 'Forma y sonido' });
  await bubble.getByText('Dos equipos').click();
  await bubble.getByText('Cuadrado').click();
  await expect(bubble.getByLabel('Dos equipos')).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(bubble).toHaveCount(0);
  await page.getByRole('button', { name: 'Salir de pantalla completa' }).click();
  await expect(page.getByLabel('Dos equipos')).toBeChecked();
});

test.describe('en una computadora', () => {
  test.use({ hasTouch: false, isMobile: false });

  test('no sale en el listado y su página dice que se abra en el celular', async ({ page }) => {
    await page.goto('/es/');
    await expect(page.getByRole('button', { name: 'Todas 23' })).toBeVisible();
    await expect(page.locator('.tools a[href="/es/elegir-con-el-dedo/"]')).toBeHidden();
    await page.goto('/es/elegir-con-el-dedo/');
    await expect(page.getByText('Hace falta una pantalla táctil')).toBeVisible();
    await expect(area(page)).toBeHidden();
  });
});
