import { readFile } from 'node:fs/promises';
import { expect, type Download, type Locator, type Page } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';
import { tools } from '../src/catalog/tools';
import { localize, type Locale } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';

/** Todas las páginas de un idioma. Salen de las fichas: una herramienta nueva se prueba sola. */
export const pagesIn = (locale: Locale) => [
  texts[locale].home,
  texts[locale].recentsPath,
  texts[locale].settingsPath,
  ...tools.map((tool) => tool[locale].path),
];

/** Pone un archivo si la página es una herramienta de PDF, para revisarla con contenido. */
export async function openPdf(page: Page, path: string, files: Awaited<ReturnType<typeof pdf>>[]) {
  const tool = tools.find((item) => Object.values(localize((locale) => item[locale].path)).includes(path));
  if (tool?.category !== 'pdf') return;
  await page.setInputFiles('input[type=file]', tool.id === 'merge-pdf' ? files : files[0]!);
  await expect(page.locator('.pdf-pages li, .merge-list li').first()).toBeVisible();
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
  const picker = page.locator('.picker:visible');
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
