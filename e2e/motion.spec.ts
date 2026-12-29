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
