import { expect } from '@playwright/test';
import { test } from './helpers';

// Las que siguen al desplazamiento (scroll) no corren solas: solo avanzan cuando la persona baja.
const running = () => document.getAnimations().filter((animation) => animation.timeline === document.timeline).map((animation) => (animation as CSSAnimation).animationName ?? 'transition');

test('nada se mueve sin parar: los efectos terminan solos', async ({ page }) => {
  for (const address of ['/es/', '/es/unir-pdf/']) {
    await page.goto(address);
    await expect.poll(() => page.evaluate(running)).toEqual([]);
  }
});

test('con movimiento reducido no hay efectos al abrir una página', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const address of ['/es/', '/es/unir-pdf/']) {
    await page.goto(address);
    const names = await page.evaluate(() =>
      [...document.querySelectorAll('main *')].flatMap((element) =>
        ['', '::after'].map((part) => getComputedStyle(element, part || null).animationName)));
    expect(new Set(names)).toEqual(new Set(['none']));
  }
});

test('al pasar de una página a otra hay un fundido, salvo con movimiento reducido', async ({ page }) => {
  await page.addInitScript(() => addEventListener('pagereveal', (event) => {
    document.documentElement.dataset.transition = String(Boolean((event as Event & { viewTransition: unknown }).viewTransition));
  }));
  const html = page.locator('html');
  for (const [motion, expected] of [['no-preference', 'true'], ['reduce', 'false']] as const) {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto('/es/');
    await page.locator('.tools .catalog a[href="/es/unir-pdf/"]').click();
    await expect(page).toHaveURL(/unir-pdf/);
    await expect(html).toHaveAttribute('data-transition', expected);
  }
});

test('las relacionadas de una herramienta entran al llegar a ellas', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 640 });
  await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
  const card = page.locator('.related li').last();
  const opacity = () => card.evaluate((li) => Number(getComputedStyle(li).opacity));
  await expect.poll(opacity).toBe(0);
  await card.evaluate((li) => li.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(opacity).toBe(1);
});

test('al bajar la portada se mueve con la página, y al llegar al pie Maki queda asomado con aire', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const bit = page.locator('.hero-bit').first();
  const moved = () => bit.evaluate((dot) => getComputedStyle(dot).translate);
  const before = await moved();
  await page.evaluate(() => scrollTo({ top: 200, behavior: 'instant' }));
  await expect.poll(moved).not.toBe(before);
  const footer = page.locator('.site-footer');
  // El hueco entre Maki y el pie de página, cuyos dientes suben 1rem por encima.
  const air = () => footer.evaluate((element) => element.getBoundingClientRect().top - element.querySelector('.footer-peek img')!.getBoundingClientRect().bottom);
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await expect.poll(air).toBeGreaterThan(20);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('las pupilas de los iconos miran hacia donde se apunta', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const pupil = page.locator('.tools .face-icon .pupil').first();
  const look = () => pupil.evaluate((circle) => getComputedStyle(circle).translate);
  await page.mouse.move(0, 0);
  await expect.poll(look).toMatch(/^-/);
  await page.mouse.move(page.viewportSize()!.width - 1, 0);
  await expect.poll(look).toMatch(/^[\d.]+px/);
});

test('el texto del pie se pinta al bajar y termina entero, también en una pantalla alta', async ({ page }) => {
  for (const height of [700, 1400]) {
    await page.setViewportSize({ width: 1280, height });
    await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
    const last = page.locator('.footer-about span').last();
    const opacity = () => last.evaluate((word) => Number(getComputedStyle(word).opacity));
    await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
    await expect.poll(opacity).toBe(1);
  }
});

test('Maki abre los ojos al acercarse al logo, y las letras se aclaran en oscuro', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const logo = page.locator('.site-logo');
  const open = logo.locator('.open');
  await expect(open).toHaveCSS('opacity', '0');
  await logo.hover();
  await expect(open).toHaveCSS('opacity', '1');
  const letters = logo.locator('.logo-letters');
  await expect(letters).toHaveCSS('fill', 'rgb(0, 0, 0)');
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  await expect(letters).toHaveCSS('fill', 'rgb(245, 241, 255)');
});
