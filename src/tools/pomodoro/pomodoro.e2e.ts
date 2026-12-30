import { expect, type Page } from '@playwright/test';
import { test } from '../../../e2e/helpers';

const time = (page: Page) => page.getByRole('timer');
const scene = (page: Page) => page.locator('.pomodoro-scene');

/** El reloj de la página, parado y adelantado a mano: nadie espera 25 minutos. */
async function open(page: Page) {
  await page.clock.install({ time: new Date('2027-01-04T09:00:00') });
  await page.goto('/es/temporizador-pomodoro/');
}

test('cuenta atrás, pausa y sigue donde estaba', async ({ page }) => {
  await open(page);
  await expect(time(page)).toHaveText('25:00');
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.clock.fastForward('05:00');
  await expect(time(page)).toHaveText(/^(20:00|19:59)$/);
  await expect(page).toHaveTitle(/^(20:00|19:59) · Trabajo \| Makits$/);
  await page.getByRole('button', { name: 'Pausar' }).click();
  const left = await time(page).textContent();
  await page.clock.fastForward('10:00');
  await expect(time(page)).toHaveText(left!);
  await page.getByRole('button', { name: 'Reiniciar' }).click();
  await expect(time(page)).toHaveText('25:00');
});

test('al acabar el trabajo ofrece el descanso, con su café', async ({ page }) => {
  await open(page);
  await expect(scene(page)).toHaveAttribute('data-scene', 'cake');
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.clock.fastForward('25:01');
  await expect(page.locator('.pomodoro-finished')).toHaveText('¡Buen trabajo! Toca descansar.');
  await expect(page.getByText('1 de 4 hasta el descanso largo')).toBeVisible();
  await page.getByRole('button', { name: 'Empezar el descanso' }).click();
  await expect(scene(page)).toHaveAttribute('data-scene', 'coffee');
  await expect(time(page)).toHaveText(/^(05:00|04:59)$/);
});

test('la escena cambia con el tiempo elegido y lo recuerda', async ({ page }) => {
  await open(page);
  const work = page.getByRole('slider', { name: 'Trabajo (min)' });
  await work.fill('45');
  await expect(scene(page)).toHaveAttribute('data-scene', 'road');
  await expect(page.getByRole('heading', { name: 'Puerto Maki → Villa Palta' })).toBeVisible();
  await work.fill('90');
  await expect(scene(page)).toHaveAttribute('data-scene', 'flight');
  await expect(time(page)).toHaveText('1:30:00');
  await page.reload();
  await expect(time(page)).toHaveText('1:30:00');
});

test('el dibujo avanza con el reloj', async ({ page }) => {
  await open(page);
  await page.getByRole('slider', { name: 'Trabajo (min)' }).fill('60');
  const car = page.locator('[data-anim="vehicle"]');
  const start = (await car.boundingBox())!;
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await page.clock.fastForward('30:00');
  await expect(page.getByText(/^39 km para llegar/)).toBeVisible();
  await expect.poll(async () => (await car.boundingBox())!.y).toBeLessThan(start.y - 40);
});

test('mientras corre no se cambia de fase ni su duración', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'Descanso', exact: true })).toBeDisabled();
  await expect(page.getByRole('slider', { name: 'Trabajo (min)' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Un minuto más' }).first()).toBeDisabled();
  await page.getByRole('button', { name: 'Saltar' }).click();
  await expect(scene(page)).toHaveAttribute('data-scene', 'coffee');
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
});
