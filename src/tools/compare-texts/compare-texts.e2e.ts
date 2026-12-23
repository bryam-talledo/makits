import { expect, test } from '@playwright/test';

test('señala las líneas y las palabras que cambiaron', async ({ page }) => {
  await page.goto('/comparar-textos/');
  await expect(page.getByText('Escribe o pega los dos textos')).toBeVisible();
  await page.getByLabel('Texto original').fill('Hola\nNos vemos el lunes a las 5\nSaludos');
  await page.getByLabel('Texto cambiado').fill('Hola\nNos vemos el martes a las 5\nSaludos\nAna');

  await expect(page.locator('.compare-summary')).toHaveText('1 línea quitada 2 líneas agregadas');
  await expect(page.locator('.compare-result del')).toHaveText(['lunes']);
  await expect(page.locator('.compare-result ins')).toHaveText(['martes']);
  await expect(page.locator('tr.is-added').last()).toContainText('Ana');

  await page.getByLabel('Texto cambiado').fill('Hola\nNos vemos el lunes a las 5\nSaludos');
  await expect(page.getByText('Los dos textos son iguales')).toBeVisible();
  await page.getByRole('button', { name: 'Borrar ambos' }).click();
  await expect(page.getByLabel('Texto original')).toBeFocused();
  await expect(page.getByLabel('Texto original')).toHaveValue('');
});

test('pliega lo que no cambió y lo muestra al pedirlo', async ({ page }) => {
  const lines = Array.from({ length: 40 }, (_, index) => `línea ${index + 1}`);
  await page.goto('/comparar-textos/');
  await page.getByLabel('Texto original').fill(lines.join('\n'));
  await page.getByLabel('Texto cambiado').fill(lines.with(39, 'final').join('\n'));
  await expect(page.locator('.compare-result tr')).toHaveCount(6);
  await page.getByRole('button', { name: 'Mostrar 36 líneas iguales' }).click();
  await expect(page.locator('.compare-result tr')).toHaveCount(41);
});

test('dos textos enormes y distintos no congelan la página', async ({ page }) => {
  const text = (seed: number) => Array.from({ length: 20_000 }, (_, index) => `${(index * seed) % 99_991}`).join('\n');
  await page.goto('/comparar-textos/', { waitUntil: 'networkidle' });
  // Escribir 20 000 líneas con fill() es lento de por sí: se ponen de golpe para medir solo la comparación.
  const put = (label: string, value: string) =>
    page.getByLabel(label).evaluate((element, value) => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
  await put('Texto original', text(7919));
  await put('Texto cambiado', text(104_729));
  await expect(page.getByText('Prueba por partes')).toBeVisible({ timeout: 15_000 });
});
