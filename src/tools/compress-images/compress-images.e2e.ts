import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { withData } from '../../../e2e/exif';
import { image, seen, test } from '../../../e2e/helpers';

const input = 'input[type=file]';
const result = (page: Page) => page.locator('.compress-result');

const downloader = (page: Page) => page.getByRole('button', { name: /^Descargar/ });
const arrow = (page: Page) => page.locator('.split-button summary');

async function download(page: Page) {
  const event = page.waitForEvent('download');
  await downloader(page).click();
  return event;
}
/** Elige el formato en la lista que abre la flecha del botón de descargar. */
async function format(page: Page, name: string) {
  await arrow(page).click();
  await page.locator('.split-button').getByRole('button', { name: new RegExp(`^${name}`) }).click();
}
const more = (page: Page) => page.getByText('Más opciones').click();
const sizeOf = async (page: Page) => (await readFile(await (await download(page)).path())).length;

test.beforeEach(async ({ page }) => {
  await page.goto('/es/comprimir-imagenes/', { waitUntil: 'networkidle' });
});

test('comprime una foto y le quita los datos ocultos', async ({ page }) => {
  const photo = await image(page, 'playa.jpg', [600, 400]);
  await page.setInputFiles(input, { ...photo, buffer: withData(photo.buffer) });
  await expect(result(page)).toContainText('600 × 400 px, JPG');
  const file = await download(page);
  expect(file.suggestedFilename()).toBe('playa-comprimida.jpg');
  const bytes = await readFile(await file.path());
  expect(bytes.length).toBeLessThan(photo.buffer.length);
  expect(bytes.includes('Acme')).toBe(false);
  expect(await seen(page, file)).toEqual({ width: 600, height: 400, corner: 'rojo' });

  await more(page);
  await page.getByRole('slider', { name: 'Calidad de la imagen' }).fill('30');
  await expect(result(page)).toBeVisible();
  expect(await sizeOf(page)).toBeLessThan(bytes.length);
});

test('cambia el tamaño sin agrandar y convierte de formato', async ({ page }) => {
  await page.setInputFiles(input, [await image(page, 'grande.png', [1000, 500], 'image/png'), await image(page, 'chica.jpg', [300, 200])]);
  await more(page);
  await page.getByRole('radio', { name: '800 px' }).check();
  await format(page, 'WebP');
  await expect(result(page).nth(0)).toContainText('800 × 400 px, WEBP');
  await expect(result(page).nth(1)).toContainText('300 × 200 px, WEBP');

  await page.getByRole('radio', { name: 'Otro' }).check();
  await page.getByLabel('Lado más largo, en px').fill('0');
  await expect(page.getByText('Escribe un número entero de 1 a 10')).toBeVisible();
  await expect(downloader(page)).toBeDisabled();
  await page.getByLabel('Lado más largo, en px').fill('100');
  await expect(result(page).nth(0)).toContainText('100 × 50 px');
  await expect(result(page).nth(1)).toContainText('100 × 67 px');

  const file = await download(page);
  expect(file.suggestedFilename()).toBe('imagenes-comprimidas.zip');
  expect(Object.keys(unzipSync(await readFile(await file.path()))).sort()).toEqual(['chica-comprimida.webp', 'grande-comprimida.webp']);
});

test('respeta el peso máximo, también cuando hay que reducir el tamaño', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'dni.jpg', [900, 600]));
  await more(page);
  await page.getByRole('radio', { name: 'Peso máximo' }).check();
  for (const weight of [200, 20]) {
    await page.getByLabel('Peso máximo de cada una, en KB').fill(String(weight));
    await expect(result(page)).toBeVisible();
    expect(await sizeOf(page)).toBeLessThanOrEqual(weight * 1000);
  }
  await expect(result(page)).not.toContainText('900 × 600');
});

test('una foto girada sale derecha', async ({ page }) => {
  const photo = await image(page, 'girada.jpg', [400, 200]);
  await page.setInputFiles(input, { ...photo, buffer: withData(photo.buffer, 6) });
  await format(page, 'PNG');
  await expect(result(page)).toContainText('200 × 400 px, PNG');
  // Con el giro 6, lo que estaba a la izquierda (rojo) queda arriba.
  expect(await seen(page, await download(page))).toEqual({ width: 200, height: 400, corner: 'rojo' });
});

test('lo transparente pasa a blanco en JPG', async ({ page }) => {
  const base64 = await page.evaluate(() => document.createElement('canvas').toDataURL('image/png').split(',')[1]!);
  await page.setInputFiles(input, { name: 'vacia.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') });
  await expect(page.getByText('Un PNG no pierde calidad')).toBeVisible();
  await format(page, 'JPG');
  await expect(result(page)).toContainText('JPG');
  const bytes = [...(await readFile(await (await download(page)).path()))];
  const pixel = await page.evaluate(async (data) => {
    const context = new OffscreenCanvas(1, 1).getContext('2d')!;
    context.drawImage(await createImageBitmap(new Blob([new Uint8Array(data)])), 0, 0);
    return [...context.getImageData(0, 0, 1, 1).data];
  }, bytes);
  expect(pixel).toEqual([255, 255, 255, 255]);
});

test('avisa de lo que no puede abrir y deja seguir con el resto', async ({ page }) => {
  await page.setInputFiles(input, { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('hola') });
  await expect(page.getByRole('alert')).toBeVisible();
  await page.setInputFiles(input, [{ name: 'rota.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('x') }, await image(page, 'bien.jpg', [90, 60])]);
  await expect(page.locator('.images-problem')).toHaveCount(1);
  await expect(result(page)).toHaveCount(1);
  expect((await download(page)).suggestedFilename()).toBe('bien-comprimida.jpg');
  await page.getByRole('button', { name: 'Quitar rota.jpg' }).click();
  await expect(page.locator('.images-list li')).toHaveCount(1);
});

const level = (page: Page, name: string) => page.locator('.compress-levels label').filter({ has: page.getByRole('radio', { name }) });
const kilobytes = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

test('dice cuánto pesan todas y cuánto pesarían con cada nivel, y descarga justo eso', async ({ page }) => {
  const photos = [await image(page, 'uno.jpg', [900, 600]), await image(page, 'dos.jpg', [600, 900])];
  await page.setInputFiles(input, photos);
  const weight = page.locator('.compress-weight');
  await expect(weight).toContainText(`Ahora ${kilobytes(photos[0]!.buffer.length + photos[1]!.buffer.length)}`);
  await expect(page.getByRole('radio', { name: 'Medio' })).toBeChecked();
  // Los tres pesos salen sin pedir nada.
  for (const name of ['Poco', 'Medio', 'Mucho']) await expect(level(page, name)).toContainText(/\d+ KB −\d+\s?%/);

  const totals: number[] = [];
  for (const name of ['Poco', 'Medio', 'Mucho']) {
    await page.getByRole('radio', { name }).check();
    await expect(weight).toContainText('% menos');
    const files = Object.values(unzipSync(await readFile(await (await download(page)).path())));
    const total = files.reduce((sum, { length }) => sum + length, 0);
    totals.push(total);
    await expect(weight).toContainText(`Comprimido ${kilobytes(total)}`);
    await expect(level(page, name)).toContainText(kilobytes(total));
  }
  expect(totals[1]).toBeLessThan(totals[0]!);
  expect(totals[2]).toBeLessThan(totals[1]!);
});

test('el nivel y el deslizador mandan sobre la misma calidad', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'uno.jpg', [300, 200]));
  const slider = page.getByRole('slider', { name: 'Calidad de la imagen' });
  await more(page);
  await page.getByRole('radio', { name: 'Mucho' }).check();
  await expect(slider).toHaveValue('50');
  await slider.fill('65');
  await expect(page.locator('.compress-levels :checked')).toHaveCount(0);
  await page.reload();
  await page.setInputFiles(input, await image(page, 'uno.jpg', [300, 200]));
  await more(page);
  await expect(slider).toHaveValue('65');
  await slider.fill('80');
  await expect(page.getByRole('radio', { name: 'Medio' })).toBeChecked();
});

test('dice cuándo no baja o pesaría más', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'foto.jpg', [600, 400]));
  const weight = page.locator('.compress-weight');
  await format(page, 'PNG');
  await expect(weight).toContainText('% más');
  // Un PNG no tiene calidad: no hay niveles que elegir.
  await expect(page.locator('.compress-levels')).toHaveCount(0);
  await more(page);
  await page.getByRole('radio', { name: 'Peso máximo' }).check();
  await page.getByLabel('Peso máximo de cada una, en KB').fill('1');
  await expect(weight).toContainText('?');
});

test('el botón dice en qué formato descarga, y la flecha cuánto pesaría en cada uno', async ({ page }) => {
  await page.setInputFiles(input, [await image(page, 'uno.jpg', [300, 200]), await image(page, 'dos.jpg', [200, 300])]);
  await expect(downloader(page)).toHaveText('Descargar en JPG');
  await arrow(page).click();
  const options = page.locator('.split-button li button');
  await expect(options).toHaveText([/^Igual que el original.*\d KB$/, /^JPG.*\d KB$/, /^PNG.*\d KB$/, /^WebP.*\d KB$/]);
  const promised = (await options.nth(3).locator('> span').last().textContent())!;

  // Elegir no descarga: se ve antes lo que va a pesar.
  const place = await page.evaluate(() => scrollY);
  // Sin el toque de Playwright, que desliza la página por su cuenta.
  await options.nth(3).evaluate((option: HTMLElement) => option.click());
  await expect(options.first()).toBeHidden();
  expect(await page.evaluate(() => scrollY)).toBe(place);
  await expect(downloader(page)).toHaveText('Descargar en WebP');
  await expect(page.locator('.compress-weight')).toContainText(`Comprimido ${promised}`);
  await page.reload();
  await page.setInputFiles(input, [await image(page, 'uno.jpg', [300, 200]), await image(page, 'dos.png', [200, 300], 'image/png')]);
  await expect(downloader(page)).toHaveText('Descargar en WebP');

  // Con formatos distintos no hay uno que decir.
  await format(page, 'Igual que el original');
  await expect(downloader(page)).toHaveText('Descargar');
});

test('la lista de formatos se maneja con el teclado', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'uno.jpg', [300, 200]));
  await arrow(page).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(arrow(page)).toBeFocused();
  await expect(downloader(page)).toHaveText('Descargar en JPG');
  await page.keyboard.press('End');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('End');
  await page.keyboard.press('Enter');
  await expect(downloader(page)).toHaveText('Descargar en WebP');
});

test('«Más opciones» dice, sin abrirlas, qué hay elegido', async ({ page }) => {
  await page.setInputFiles(input, await image(page, 'uno.jpg', [300, 200]));
  const summary = page.locator('.compress-more summary');
  await expect(summary).toContainText('Tamaño original, sin peso máximo');
  await more(page);
  await page.getByRole('radio', { name: '800 px' }).check();
  await page.getByRole('radio', { name: 'Peso máximo' }).check();
  await more(page);
  await expect(summary).toContainText('Hasta 800 px, máximo 500 KB');
});

test('en iPhone crea WebP con el codificador de vídeo, también con transparencia', async ({ page }) => {
  // Como en iPhone, en Safari o en Chrome: al pedirle un WebP al canvas, devuelve un PNG sin avisar.
  await page.addInitScript(() => {
    const { toBlob } = HTMLCanvasElement.prototype;
    HTMLCanvasElement.prototype.toBlob = function (done, type, quality) {
      toBlob.call(this, done, type === 'image/webp' ? 'image/png' : type, quality);
    };
    // Sin él todo se hace en la página, donde sí llega este cambio.
    Reflect.deleteProperty(window, 'OffscreenCanvas');
  });
  await page.goto('/es/comprimir-imagenes/', { waitUntil: 'networkidle' });
  /** Medidas impares y tres franjas: roja, verde a medio ver y nada. */
  const base64 = await page.evaluate(() => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 301, height: 199 });
    const context = canvas.getContext('2d')!;
    context.fillStyle = 'rgb(200 40 30)';
    context.fillRect(0, 0, 100, 199);
    context.fillStyle = 'rgb(30 160 60 / 50%)';
    context.fillRect(100, 0, 100, 199);
    return canvas.toDataURL('image/png').split(',')[1]!;
  });
  await page.setInputFiles(input, [await image(page, 'foto.jpg', [301, 199]), { name: 'franjas.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') }]);
  await expect(result(page).nth(1)).toBeVisible();
  const jpg = (await result(page).first().textContent())!;
  await format(page, 'WebP');
  await expect(result(page)).toContainText(['301 × 199 px, WEBP', '301 × 199 px, WEBP']);
  expect(parseInt((await result(page).first().textContent())!)).toBeLessThan(parseInt(jpg));

  const files = unzipSync(await readFile(await (await download(page)).path()));
  const colors = await page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)], { type: 'image/webp' }));
    const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
    const context = canvas.getContext('2d')!;
    context.drawImage(bitmap, 0, 0);
    return [bitmap.width, bitmap.height, ...[50, 150, 250].map((x) => [...context.getImageData(x, 100, 1, 1).data])];
  }, [...files['franjas-comprimida.webp']!]);
  expect(colors.slice(0, 2)).toEqual([301, 199]);
  const [red, green, clear] = colors.slice(2) as number[][];
  const near = (color: number[], wanted: number[]) => color.forEach((value, i) => expect(Math.abs(value - wanted[i]!)).toBeLessThan(12));
  near(red!, [200, 40, 30, 255]);
  near(green!, [30, 160, 60, 128]);
  expect(clear![3]).toBe(0);
});
