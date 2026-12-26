import { expect, type Page } from '@playwright/test';
import { test } from '../../../e2e/helpers';

const options = (page: Page) => page.getByLabel('Opciones, una por línea');
const labels = (page: Page) => page.locator('.wheel-drawing text');
const result = (page: Page) => page.locator('.wheel-result strong');

/** La opción dibujada justo debajo de la flecha. */
const pointed = (page: Page) =>
  page.locator('.wheel-drawing').evaluate((svg) => {
    svg.scrollIntoView({ block: 'center', behavior: 'instant' });
    const box = svg.querySelector('.wheel-pointer')!.getBoundingClientRect();
    const slice = document.elementsFromPoint(box.x + box.width / 2, box.bottom + 3).find((element) => element.matches('.wheel-slice'));
    return slice?.parentElement!.querySelector('text')!.textContent;
  });

test('gira y la flecha señala la opción que salió', async ({ page }) => {
  await page.goto('/es/ruleta-para-decidir/');
  await options(page).fill('Ana\n\n Luis \nRosa\nJosé\nMar');
  await expect(labels(page)).toHaveText(['Ana', 'Luis', 'Rosa', 'José', 'Mar']);
  await page.getByRole('button', { name: 'Girar', exact: true }).click();
  await expect(page.getByText('Girando…')).toBeVisible();
  await expect(result(page)).toHaveText(/^(Ana|Luis|Rosa|José|Mar)$/);
  expect(await pointed(page)).toBe(await result(page).textContent());
  await expect(page.getByRole('button', { name: 'Girar otra vez' })).toBeEnabled();
  // Las demás se apagan para que se note la que ganó.
  await expect(page.locator('.wheel-drawing .is-out')).toHaveCount(4);
  await expect(labels(page)).toHaveCount(5);
});

test('al ganar caen papelitos que no estorban y se quitan solos', async ({ page }) => {
  await page.goto('/es/ruleta-para-decidir/');
  // Un nombre que ocupa todo el ancho: al crecer no debe ensanchar la página.
  await options(page).fill(Array(3).fill('Una opción larguísima '.repeat(4)).join('\n'));
  await page.getByRole('button', { name: 'Girar', exact: true }).click();
  const confetti = page.locator('.wheel-confetti');
  await expect(confetti).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(confetti).toHaveCount(0);
  await expect(result(page)).toBeVisible();

  // Se puede volver a girar sin esperar a que terminen.
  await page.getByRole('button', { name: 'Girar otra vez' }).click();
  await expect(confetti).toBeAttached();
  await page.getByRole('button', { name: 'Girar otra vez' }).click();
  await expect(page.getByText('Girando…')).toBeVisible();
  await expect(confetti).toHaveCount(0);
});

test.describe('con movimiento reducido', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('el resultado sale al instante', async ({ page }) => {
    await page.goto('/es/ruleta-para-decidir/');
    await options(page).fill('Ana\nLuis\nRosa');
    for (let turn = 0; turn < 5; turn++) {
      await page.getByRole('button', { name: /^Girar/ }).click();
      await expect(result(page)).toBeVisible();
      await expect(page.locator('.wheel-confetti')).toHaveCount(0);
      expect(await page.locator('.wheel-drawing').evaluate((svg) => svg.getAnimations({ subtree: true }).length)).toBe(0);
      expect(await pointed(page)).toBe(await result(page).textContent());
    }
  });

  test('al quitar la que sale no se repite ninguna, y se puede empezar de nuevo', async ({ page }) => {
    await page.goto('/es/ruleta-para-decidir/');
    await options(page).fill('Ana\nLuis\nRosa');
    await page.getByLabel('Quitar la que salga').check();
    const seen: string[] = [];
    for (let turn = 0; turn < 3; turn++) {
      await page.getByRole('button', { name: /^Girar/ }).click();
      await expect(labels(page)).toHaveCount(3 - turn);
      expect(await pointed(page)).toBe(await result(page).textContent());
      seen.push((await result(page).textContent())!);
    }
    expect([...seen].sort()).toEqual(['Ana', 'Luis', 'Rosa']);
    await expect(page.getByRole('region', { name: 'Ya salieron' }).getByRole('listitem')).toHaveText(seen);
    // Lo escrito sigue ahí: quitar una opción de la ruleta no la borra de la lista.
    await expect(options(page)).toHaveValue('Ana\nLuis\nRosa');

    await page.getByRole('button', { name: 'Empezar de nuevo' }).click();
    await expect(labels(page)).toHaveCount(3);
    await expect(page.getByRole('region', { name: 'Ya salieron' })).toHaveCount(0);
  });

  test('se puede sumar una opción a medio sorteo sin que vuelvan las que salieron', async ({ page }) => {
    await page.goto('/es/ruleta-para-decidir/');
    await options(page).fill('Ana\nLuis');
    await page.getByLabel('Quitar la que salga').check();
    await page.getByRole('button', { name: 'Girar', exact: true }).click();
    const first = (await result(page).textContent())!;
    await options(page).fill('Ana\nLuis\nRosa');
    await expect(labels(page)).toHaveText(['Ana', 'Luis', 'Rosa'].filter((name) => name !== first));
    await page.getByRole('button', { name: 'Volver a poner todas' }).click();
    await expect(labels(page)).toHaveCount(3);
  });
});

test('empieza con un ejemplo que desaparece al escribir', async ({ page }) => {
  await page.goto('/es/ruleta-para-decidir/');
  await expect(labels(page)).toHaveCount(6);
  await page.getByRole('button', { name: 'Escribir mis opciones' }).click();
  await expect(options(page)).toBeFocused();
  await page.keyboard.type('Ana');
  await expect(labels(page)).toHaveText(['Ana']);
  await expect(page.getByText('Esto es un ejemplo.')).toHaveCount(0);
});

test('avisa si faltan o sobran opciones', async ({ page }) => {
  await page.goto('/es/ruleta-para-decidir/');
  const spin = page.getByRole('button', { name: 'Girar', exact: true });
  await options(page).fill('Ana');
  await expect(page.getByRole('alert')).toHaveText('Escribe al menos dos opciones.');
  await expect(spin).toBeDisabled();
  await options(page).fill(Array.from({ length: 101 }, (_, index) => index).join('\n'));
  await expect(page.getByRole('alert')).toContainText('Caben hasta 100 opciones');
  await expect(spin).toBeDisabled();
  await options(page).fill(Array.from({ length: 100 }, (_, index) => index).join('\n'));
  await expect(page.locator('.wheel-slice')).toHaveCount(100);
  await expect(spin).toBeEnabled();
});

test('en un celular bajo, al girar se ven la flecha y el resultado', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo aplica a pantallas táctiles');
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/es/ruleta-para-decidir/');
  await page.getByRole('button', { name: 'Girar', exact: true }).tap();
  await expect(result(page)).toBeVisible();
  await expect(page.locator('.wheel-pointer')).toBeInViewport({ ratio: 0.99 });
  const covered = await page.evaluate(() => {
    const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
    return box('.wheel-result').bottom - box('.wheel .action-bar').top;
  });
  expect(covered).toBeLessThanOrEqual(0);
});
