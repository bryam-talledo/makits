import { expect } from '@playwright/test';
import { test } from './helpers';

/**
 * Al recargar, el código ya está en el navegador y llega al instante. Si algo lo pide antes de que se lea
 * el importmap, los textos no se encuentran y la página se queda dibujada pero sin responder.
 */
for (const path of ['/es/', '/es/unir-pdf/']) {
  test(`${path} sigue respondiendo al recargar`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    await page.goto(path, { waitUntil: 'networkidle' });
    for (let reload = 0; reload < 3; reload++) {
      // Recargar de inmediato no siempre lo provoca: hace falta una pausa.
      await page.waitForTimeout(1500);
      await page.reload({ waitUntil: 'networkidle' });
    }
    expect(errors).toEqual([]);
  });
}
