import { readFile } from 'node:fs/promises';
import { expect, type Download, type Page } from '@playwright/test';
import { test } from '../../../e2e/helpers';
import { encodeQr } from './encoder';

const LINK = 'https://makits.netlify.app/';

/** Lee de una imagen qué cuadritos son oscuros, mirando el centro de cada uno. */
async function modulesIn(page: Page, bytes: Buffer, count: number, margin: number) {
  return page.evaluate(async ({ data, count, margin }) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
    context.drawImage(bitmap, 0, 0);
    const side = bitmap.width / (count + margin * 2);
    return Array.from({ length: count }, (_, y) =>
      Array.from({ length: count }, (_, x) => {
        const [red, green, blue] = context.getImageData((x + margin + 0.5) * side, (y + margin + 0.5) * side, 1, 1).data;
        return 0.3 * red! + 0.59 * green! + 0.11 * blue! < 128;
      }),
    );
  }, { data: [...bytes], count, margin });
}
const contentOf = async (download: Download) => readFile(await download.path());

test.beforeEach(async ({ page }) => {
  await page.goto('/es/codigo-qr/', { waitUntil: 'networkidle' });
});

test('sin escribir se ve un ejemplo, que no se confunde con el propio', async ({ page }) => {
  const hint = page.getByText('Escribe tu enlace para crear el tuyo.');
  await expect(hint).toBeVisible();
  await expect(page.getByLabel('Tu enlace o texto')).toHaveAttribute('placeholder', 'https://makits.netlify.app');
  await expect(page.getByRole('img', { name: 'Una ciudad en 3D vista de lado' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Descargar imagen' })).toBeDisabled();
  await page.getByRole('radio', { name: 'Normal' }).check();
  await expect(page.getByRole('img', { name: 'Código QR de ejemplo' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'SVG para imprimir' })).toBeDisabled();

  const stage = page.locator('.qr-stage');
  // Medido desde el inicio de la página: elegir «Normal» pudo dejarla aún deslizándose.
  const place = () => stage.evaluate((element) => { const { top, height, width } = element.getBoundingClientRect(); return { top: Math.round(top + scrollY), height, width }; });
  const before = await place();
  await page.getByLabel('Tu enlace o texto').fill(LINK);
  await expect(hint).toHaveCount(0);
  await expect(page.getByRole('img', { name: 'Tu código QR' })).toBeVisible();
  // Al desaparecer el aviso, el código no salta.
  expect(await place()).toEqual(before);
});

test('en una computadora se escribe, se ve y se descarga sin bajar la página', async ({ page, isMobile }) => {
  test.skip(isMobile, 'en móvil el código va debajo');
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.getByLabel('Tu enlace o texto').fill(LINK);
  for (const part of [page.locator('.qr-stage'), page.getByRole('button', { name: 'Ver desde arriba' }), page.getByRole('button', { name: 'Descargar imagen' })]) {
    await expect(part).toBeInViewport({ ratio: 1 });
  }
});

test('crea el código de un enlace y lo descarga', async ({ page }) => {
  const save = page.getByRole('button', { name: 'Descargar imagen' });
  await expect(save).toBeDisabled();
  await page.getByLabel('Tu enlace o texto').fill(LINK);
  await page.getByRole('radio', { name: 'Normal' }).check();
  await expect(page.getByRole('img', { name: 'Tu código QR' })).toBeVisible();
  let event = page.waitForEvent('download');
  await save.click();
  expect((await event).suggestedFilename()).toBe('codigo-qr.png');
  const matrix = encodeQr(LINK)!;
  expect(await modulesIn(page, await contentOf(await event), matrix.length, 4)).toEqual(matrix);

  event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'SVG para imprimir' }).click();
  expect((await event).suggestedFilename()).toBe('codigo-qr.svg');
  expect(String(await contentOf(await event))).toMatch(/^<svg .*<\/svg>$/);
});

test('la ciudad en 3D enseña el mismo código vista desde arriba', async ({ page }) => {
  await page.getByLabel('Tu enlace o texto').fill(LINK);
  await expect(page.getByRole('img', { name: 'Una ciudad en 3D vista de lado' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver desde arriba' }).click();
  await expect(page.getByRole('img', { name: 'La ciudad vista desde arriba' })).toHaveAttribute('data-settled', 'true');
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar imagen' }).click();
  const matrix = encodeQr(LINK)!;
  expect(await modulesIn(page, await contentOf(await event), matrix.length, 4)).toEqual(matrix);

  await page.getByRole('button', { name: 'Ver de lado' }).click();
  await expect(page.getByRole('img', { name: 'Una ciudad en 3D vista de lado' })).toHaveAttribute('data-settled', 'true');
});

test('la ciudad gira hacia donde se arrastra', async ({ page }) => {
  await page.getByLabel('Tu enlace o texto').fill(LINK);
  /** Dónde queda la esquina del suelo más cercana: de 0 a 1, de izquierda a derecha. La descarga sale como se está viendo. */
  const nearest = async () => {
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Descargar imagen' }).click();
    return page.evaluate(async (data) => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')!;
      context.drawImage(bitmap, 0, 0);
      const pixels = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
      const last = pixels.findLastIndex((value, index) => index % 4 === 3 && value > 128);
      return (((last - 3) / 4) % bitmap.width) / bitmap.width;
    }, [...(await contentOf(await event))]);
  };
  const before = await nearest();
  const city = page.getByRole('img', { name: 'Una ciudad en 3D vista de lado' });
  await city.scrollIntoViewIfNeeded();
  const box = (await city.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 3];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y);
  await page.mouse.up();
  expect(await nearest()).toBeGreaterThan(before + 0.05);
});

test('crea el código de una red wifi', async ({ page }) => {
  await page.getByLabel('Red wifi').check();
  await expect(page.getByText('Escribe tu red para crear el tuyo.')).toBeVisible();
  await page.getByRole('radio', { name: 'Normal' }).check();
  await page.getByLabel('Nombre de la red').fill('Casa');
  await page.getByLabel('Contraseña').fill('clave123');
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar imagen' }).click();
  const matrix = encodeQr('WIFI:T:WPA;S:Casa;P:clave123;;')!;
  expect(await modulesIn(page, await contentOf(await event), matrix.length, 4)).toEqual(matrix);
});

test('avisa si el texto es largo o no cabe', async ({ page }) => {
  await page.getByLabel('Tu enlace o texto').fill('x'.repeat(700));
  await expect(page.getByText('Con tanto texto, los cuadritos salen muy pequeños')).toBeVisible();
  await page.getByLabel('Tu enlace o texto').fill('x'.repeat(2400));
  await expect(page.getByText('Es demasiado largo para un código QR')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Descargar imagen' })).toBeDisabled();
});

test('sin 3D en el navegador, queda el código normal', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByLabel('Tu enlace o texto').fill('hola');
  await expect(page.getByText('Tu navegador no puede dibujar en 3D ahora mismo.')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Tu código QR' })).toBeVisible();
});

test('nada se desborda y todo se puede tocar', async ({ page }) => {
  await page.getByLabel('Tu enlace o texto').fill(LINK + 'x'.repeat(80));
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 640 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `a ${width}`).toBeLessThanOrEqual(0);
    for (const button of await page.locator('.qr button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
});
