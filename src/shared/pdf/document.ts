import { degrees, EncryptedPDFError, ParseSpeeds, PDFArray, PDFDict, PDFDocument, PDFName, PDFNumber } from '@cantoo/pdf-lib';
import type { PageSize } from './options';
import { PdfError } from './problem';

export interface PdfInfo {
  pages: number;
  /** Aquí siempre se escribe un archivo nuevo, así que una firma digital deja de ser válida. */
  signed: boolean;
  /** Los campos rellenables pueden dejar de ser editables al copiarse. */
  form: boolean;
  /** Ancho entre alto de cada página, tal como se ve. Vacío si no se pudo saber. */
  shapes: number[];
}

export async function load(bytes: Uint8Array): Promise<PDFDocument> {
  try {
    const document = await PDFDocument.load(bytes, {
      parseSpeed: ParseSpeeds.Fastest,
      updateMetadata: false,
    });
    if (document.getPageCount() === 0) throw new PdfError('damaged');
    return document;
  } catch (error) {
    throw new PdfError(error instanceof EncryptedPDFError ? 'encrypted' : 'damaged');
  }
}

export async function inspectPdf(bytes: Uint8Array): Promise<PdfInfo> {
  const document = await load(bytes);
  let signed = false;
  let form = false;
  try {
    const acroForm = document.catalog.lookupMaybe(PDFName.of('AcroForm'), PDFDict);
    if (acroForm) {
      const flags = acroForm.lookupMaybe(PDFName.of('SigFlags'), PDFNumber)?.asNumber() ?? 0;
      signed = (flags & 1) === 1;
      form = !signed && document.getForm().getFields().length > 0;
    }
  } catch {
    // Un formulario mal construido no impide copiar las páginas.
  }
  return { pages: document.getPageCount(), signed, form, shapes: shapesOf(document) };
}

function shapesOf(document: PDFDocument): number[] {
  try {
    return document.getPages().map((page) => {
      const { width, height } = page.getCropBox();
      return page.getRotation().angle % 180 ? height / width : width / height;
    });
  } catch {
    return []; // Una página mal construida no impide usar el PDF.
  }
}

export interface PdfImage {
  type: 'jpeg' | 'png';
  bytes: Uint8Array<ArrayBuffer>;
  /** Grados que gira su página, en el sentido del reloj: 0, 90, 180 o 270. */
  turn?: number;
}

export interface PageOptions {
  size: PageSize;
  /** No cuenta si la página es del tamaño de la imagen. */
  margin: boolean;
}

/** En puntos: 72 por pulgada. */
const PAPER = { a4: [595.28, 841.89], letter: [612, 792] } as const;
const MARGIN = 28; // un centímetro
/** Ningún lado de una página puede medir más. */
const LONGEST_PAGE = 14_400;

/**
 * Una página por imagen, en su orden. La hoja se pone vertical u horizontal según la imagen.
 * Al girar una, gira la página entera: la imagen no se vuelve a comprimir ni pierde calidad.
 */
export async function createFromImages(images: PdfImage[], { size, margin }: PageOptions): Promise<Uint8Array> {
  const document = await createDocument();
  for (const { type, bytes, turn = 0 } of images) {
    const image = await (type === 'jpeg' ? document.embedJpg(bytes) : document.embedPng(bytes));
    if (size === 'image') {
      // En pantalla, 96 píxeles son una pulgada.
      const { width, height } = image.scale(Math.min(0.75, LONGEST_PAGE / Math.max(image.width, image.height)));
      const page = document.addPage([width, height]);
      page.drawImage(image, { x: 0, y: 0, width, height });
      page.setRotation(degrees(turn));
      continue;
    }
    const [short, long] = PAPER[size];
    const page = document.addPage(image.width > image.height ? [long, short] : [short, long]);
    const space = margin ? MARGIN * 2 : 0;
    const { width, height } = image.scaleToFit(page.getWidth() - space, page.getHeight() - space);
    page.drawImage(image, { x: (page.getWidth() - width) / 2, y: (page.getHeight() - height) / 2, width, height });
    page.setRotation(degrees(turn));
  }
  return document.save({ objectsPerTick: Infinity });
}

async function createDocument() {
  const document = await PDFDocument.create();
  document.setProducer('Makits');
  document.setCreator('Makits');
  return document;
}

/**
 * Lee cada documento justo antes de copiarlo en vez de cargarlos todos juntos:
 * así el original puede liberarse de la memoria antes de abrir el siguiente.
 */
export async function mergePdfs(
  sources: Array<() => Promise<Uint8Array>>,
  onProgress: (done: number) => void = () => {},
): Promise<Uint8Array> {
  const result = await createDocument();

  for (const [index, read] of sources.entries()) {
    const source = await load(await read());
    try {
      const pages = await result.copyPages(source, source.getPageIndices());
      for (const page of pages) result.addPage(page);
    } catch {
      throw new PdfError('damaged');
    }
    onProgress(index + 1);
  }

  return result.save({ objectsPerTick: Infinity });
}

const INHERITED_BY_FIELDS = ['FT', 'Ff', 'V', 'DA', 'MaxLen', 'Opt'].map((name) => PDFName.of(name));

/**
 * Un enlace interno o un campo de formulario apunta a otras páginas, y al copiar
 * la suya se las llevaría escondidas dentro del archivo. Aquí se cortan esos hilos.
 */
function isolatePages(document: PDFDocument) {
  for (const { node } of document.getPages()) {
    node.delete(PDFName.of('B'));
    const annotations = node.lookupMaybe(PDFName.of('Annots'), PDFArray);
    if (!annotations) continue;
    for (let index = annotations.size() - 1; index >= 0; index--) {
      const annotation = annotations.lookup(index);
      if (!(annotation instanceof PDFDict)) continue;
      const action = annotation.lookup(PDFName.of('A'));
      const goesToPage =
        annotation.has(PDFName.of('Dest')) || (action instanceof PDFDict && action.lookup(PDFName.of('S')) === PDFName.of('GoTo'));
      if (goesToPage) {
        annotations.remove(index);
        continue;
      }
      annotation.delete(PDFName.of('P'));
      if (annotation.lookup(PDFName.of('Subtype')) !== PDFName.of('Widget')) continue;
      // El campo guarda su valor en un nivel superior que comparte con otras páginas: se copia y se suelta.
      let parent = annotation.lookup(PDFName.of('Parent'));
      for (let level = 0; parent instanceof PDFDict && level < 32; level++) {
        for (const name of INHERITED_BY_FIELDS) {
          const value = parent.get(name);
          if (value && !annotation.has(name)) annotation.set(name, value);
        }
        parent = parent.lookup(PDFName.of('Parent'));
      }
      annotation.delete(PDFName.of('Parent'));
    }
  }
}

/** Crea un PDF por cada lista de páginas (desde 0), en el orden de la lista. */
export async function extractPages(
  bytes: Uint8Array,
  parts: number[][],
  onProgress: (done: number) => void = () => {},
): Promise<Uint8Array[]> {
  const source = await load(bytes);
  const results: Uint8Array[] = [];
  try {
    isolatePages(source);
    for (const [index, pages] of parts.entries()) {
      const result = await createDocument();
      for (const page of await result.copyPages(source, pages)) result.addPage(page);
      results.push(await result.save({ objectsPerTick: Infinity }));
      onProgress(index + 1);
    }
  } catch {
    throw new PdfError('damaged');
  }
  return results;
}
