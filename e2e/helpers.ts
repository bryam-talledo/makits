import { readFile } from 'node:fs/promises';
import { expect, test as base, type Download, type Locator, type Page } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';
import { tools } from '../src/catalog/tools';
import { localize, type Locale } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';

/**
 * El de Playwright, pero al abrir una página espera a que responda. Lo que se ve llega antes que
 * su código: un archivo elegido en ese instante se perdía y la prueba fallaba de vez en cuando.
 */
export const test = base.extend({
  page: async ({ page }, use) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      // Astro quita su marca `ssr` cuando React empieza, no cuando termina: en un equipo lento pasa
      // casi un segundo entre una cosa y otra. React deja la suya en cada elemento que ya atiende.
      await page.waitForFunction(() =>
        [...document.querySelectorAll('astro-island')].every(
          ({ firstElementChild: first }) => !first || Object.keys(first).some((key) => key.startsWith('__reactProps')),
        ),
      );
      // Y un instante después corren los efectos, que son los que escuchan.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));
      return response;
    };
    await use(page);
  },
});

/** Todas las páginas de un idioma. Salen de las fichas: una herramienta nueva se prueba sola. */
export const pagesIn = (locale: Locale) => [
  texts[locale].home,
  texts[locale].recentsPath,
  texts[locale].settingsPath,
  ...tools.map((tool) => tool[locale].path),
];

/** Pone archivos si la página es una herramienta de PDF o de imágenes, para revisarla con contenido. */
export async function openFiles(page: Page, path: string, files: Awaited<ReturnType<typeof pdf>>[]) {
  const tool = tools.find((item) => Object.values(localize((locale) => item[locale].path)).includes(path));
  if (tool?.category === 'images' || tool?.id === 'images-to-pdf') {
    await page.setInputFiles('input[type=file]', 'public/favicon.png');
    await expect(page.locator('.photo-code, .images-thumb img').first()).toBeVisible();
  } else if (tool?.category === 'pdf') {
    await page.setInputFiles('input[type=file]', tool.id === 'merge-pdf' ? files : files[0]!);
    await expect(page.locator('.pdf-pages li, .merge-list li, .sign-pad, .pdf-password, .compress-pdf').first()).toBeVisible();
  }
}

/** Una imagen con mucho detalle, para que comprimirla se note. La mitad izquierda es roja y la derecha, azul. */
export async function image(page: Page, name: string, [width, height]: [number, number], type = 'image/jpeg') {
  const base64 = await page.evaluate(([width, height, type]) => {
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const context = canvas.getContext('2d')!;
    const pixels = context.createImageData(width, height);
    let seed = 7;
    for (let i = 0; i < pixels.data.length; i += 4) {
      seed = (seed * 48271) % 2147483647;
      const noise = seed % 90;
      const left = (i / 4) % width < width / 2;
      pixels.data.set([left ? 255 - noise : noise, noise, left ? noise : 255 - noise, 255], i);
    }
    context.putImageData(pixels, 0, 0);
    return canvas.toDataURL(type, 0.95).split(',')[1]!;
  }, [width, height, type] as const);
  return { name, mimeType: type, buffer: Buffer.from(base64, 'base64') };
}

/** Lo que ve el navegador al abrir una imagen descargada: medidas y color cerca de la esquina de arriba a la izquierda. */
export async function seen(page: Page, download: Download) {
  const bytes = [...(await readFile(await download.path()))];
  return page.evaluate(async (data) => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)]));
    const context = new OffscreenCanvas(1, 1).getContext('2d')!;
    context.drawImage(bitmap, 0, 0, bitmap.width / 4, bitmap.height / 4, 0, 0, 1, 1);
    const [red, , blue] = context.getImageData(0, 0, 1, 1).data;
    return { width: bitmap.width, height: bitmap.height, corner: red! > blue! ? 'rojo' : 'azul' };
  }, bytes);
}

/** El ancho de cada página sirve de etiqueta para comprobar el orden. */
export async function pdf(name: string, widths: number[], userPassword?: string) {
  const document = await PDFDocument.create();
  for (const width of widths) document.addPage([width, 400]).drawText(name);
  if (userPassword) document.encrypt({ userPassword, ownerPassword: 'otra' });
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(await document.save()) };
}

export async function widthsOf(download: Download) {
  const document = await PDFDocument.load(await readFile(await download.path()));
  return document.getPages().map((page) => page.getWidth());
}

/** En el celular, la navegación, el modo y el idioma están en el menú lateral. */
export async function openMenu(page: Page) {
  const button = page.locator('#menu-open');
  if (await button.isVisible()) await button.click();
}

export async function chooseLanguage(page: Page, name: string) {
  // Configuración tiene el selector en la propia página
  if (!(await page.locator('.settings').count())) await openMenu(page);
  const picker = page.locator('[data-language] .picker:visible');
  await picker.locator('summary').click();
  await picker.getByRole('link', { name }).click();
}

/** Un PDF con un campo para rellenar. */
export async function formPdf(name: string) {
  const document = await PDFDocument.create();
  document.getForm().createTextField('nombre').addToPage(document.addPage([100, 400]));
  return { name, mimeType: 'application/pdf', buffer: Buffer.from(await document.save()) };
}

/** Archivos como los que llegan al arrastrarlos desde el sistema. Se usan con `dispatchEvent('drop', { dataTransfer })`. */
export const dragged = (page: Page, files: { name: string; mimeType: string; buffer: Buffer }[]) =>
  page.evaluateHandle((data) => {
    const transfer = new DataTransfer();
    for (const { name, type, bytes } of data) transfer.items.add(new File([new Uint8Array(bytes)], name, { type }));
    return transfer;
  }, files.map(({ name, mimeType, buffer }) => ({ name, type: mimeType, bytes: [...buffer] })));

/** Suelta archivos sobre un elemento, como al arrastrarlos desde el sistema. */
export async function drop(target: Locator, files: Parameters<typeof dragged>[1]) {
  await target.dispatchEvent('drop', { dataTransfer: await dragged(target.page(), files) });
}

/** Pega archivos copiados, como una captura de pantalla. Con `text`, como lo que copia Excel: texto y su imagen. */
export async function paste(target: Locator, files: Parameters<typeof dragged>[1], text = '') {
  const clipboardData = await dragged(target.page(), files);
  if (text) await clipboardData.evaluate((data, value) => data.setData('text/plain', value), text);
  await target.evaluate(
    (element, data) => element.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })),
    clipboardData,
  );
}
