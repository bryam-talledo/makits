import { EncryptedPDFError, ParseSpeeds, PDFDict, PDFDocument, PDFName, PDFNumber } from '@cantoo/pdf-lib';

export type PdfProblem = 'encrypted' | 'damaged';

export class PdfError extends Error {
  constructor(readonly problem: PdfProblem) {
    super(problem);
    this.name = 'PdfError';
  }
}

export interface PdfInfo {
  pages: number;
  /** Unir reescribe el archivo, así que una firma digital deja de ser válida. */
  signed: boolean;
  /** Los campos rellenables pueden dejar de ser editables al copiarse. */
  form: boolean;
}

async function load(bytes: Uint8Array): Promise<PDFDocument> {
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
  return { pages: document.getPageCount(), signed, form };
}

/**
 * Lee cada documento justo antes de copiarlo en vez de cargarlos todos juntos:
 * así el original puede liberarse de la memoria antes de abrir el siguiente.
 */
export async function mergePdfs(
  sources: Array<() => Promise<Uint8Array>>,
  onProgress: (done: number) => void = () => {},
): Promise<Uint8Array> {
  const result = await PDFDocument.create();
  result.setProducer('Makits');
  result.setCreator('Makits');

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
