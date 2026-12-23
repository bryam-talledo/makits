import { readFile } from 'node:fs/promises';
import type { Download } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';

/** Cada página en español y en inglés. */
export const pages = [
  ['/', '/en/'],
  ['/unir-pdf/', '/en/merge-pdf/'],
  ['/contar-palabras/', '/en/word-counter/'],
  ['/datos-de-prueba/', '/en/test-data/'],
  ['/comparar-textos/', '/en/compare-texts/'],
  ['/generar-contrasenas/', '/en/password-generator/'],
  ['/convertir-colores/', '/en/color-converter/'],
  ['/separar-pdf/', '/en/split-pdf/'],
  ['/ordenar-pdf/', '/en/organize-pdf/'],
  ['/configuracion/', '/en/settings/'],
] as const;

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
