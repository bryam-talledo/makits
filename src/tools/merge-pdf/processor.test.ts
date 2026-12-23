import { describe, expect, it } from 'vitest';
import { degrees, PDFDocument, PDFName } from '@cantoo/pdf-lib';
import { inspectPdf, mergePdfs } from './processor';

/** El ancho de cada página sirve de etiqueta para comprobar el orden. */
async function makePdf(widths: number[]): Promise<Uint8Array> {
  const document = await PDFDocument.create();
  for (const width of widths) document.addPage([width, 400]).drawText(`Página ${width}`);
  return document.save();
}

const merge = (...files: Uint8Array[]) => mergePdfs(files.map((file) => async () => file));

const widthsOf = async (bytes: Uint8Array) =>
  (await PDFDocument.load(bytes)).getPages().map((page) => page.getWidth());

describe('mergePdfs', () => {
  it('conserva todas las páginas y el orden de los archivos', async () => {
    const a = await makePdf([101, 102]);
    const b = await makePdf([201]);
    const c = await makePdf([301, 302, 303]);
    expect(await widthsOf(await merge(c, a, b))).toEqual([301, 302, 303, 101, 102, 201]);
  });

  it('acepta el mismo archivo dos veces', async () => {
    const a = await makePdf([101, 102]);
    expect(await widthsOf(await merge(a, a))).toEqual([101, 102, 101, 102]);
  });

  it('conserva la rotación', async () => {
    const document = await PDFDocument.create();
    document.addPage([200, 300]).setRotation(degrees(90));
    const merged = await PDFDocument.load(await merge(await document.save(), await makePdf([100])));
    expect(merged.getPages().map((page) => page.getRotation().angle)).toEqual([90, 0]);
  });

  it('no arrastra título ni autor de los originales', async () => {
    const document = await PDFDocument.create();
    document.addPage();
    document.setTitle('Informe secreto');
    document.setAuthor('Ana');
    const merged = await PDFDocument.load(await merge(await document.save(), await makePdf([100])), {
      updateMetadata: false,
    });
    expect(merged.getTitle()).toBeUndefined();
    expect(merged.getAuthor()).toBeUndefined();
    expect(merged.getProducer()).toBe('Makits');
  });

  it('informa del progreso archivo por archivo', async () => {
    const a = await makePdf([100]);
    const progress: number[] = [];
    await mergePdfs([async () => a, async () => a, async () => a], (done) => progress.push(done));
    expect(progress).toEqual([1, 2, 3]);
  });
});

describe('inspectPdf', () => {
  it('cuenta las páginas', async () => {
    expect(await inspectPdf(await makePdf([1, 2, 3]))).toEqual({ pages: 3, signed: false, form: false });
  });

  it('avisa si hay campos de formulario', async () => {
    const document = await PDFDocument.create();
    document.getForm().createTextField('nombre').addToPage(document.addPage());
    expect(await inspectPdf(await document.save())).toMatchObject({ form: true, signed: false });
  });

  it('avisa si hay una firma digital', async () => {
    const document = await PDFDocument.create();
    document.addPage();
    document.catalog.set(PDFName.of('AcroForm'), document.context.obj({ SigFlags: 3, Fields: [] }));
    expect(await inspectPdf(await document.save())).toMatchObject({ signed: true });
  });

  it('distingue un PDF con contraseña', async () => {
    const document = await PDFDocument.create();
    document.addPage();
    document.encrypt({ userPassword: 'clave', ownerPassword: 'otra' });
    await expect(inspectPdf(await document.save())).rejects.toMatchObject({ problem: 'encrypted' });
  });

  it.each([
    ['vacío', async () => new Uint8Array()],
    ['que no es PDF', async () => new TextEncoder().encode('Hola, soy un texto')],
    ['cortado a la mitad', async () => (await makePdf([1, 2, 3])).slice(0, 300)],
  ])('rechaza un archivo %s', async (_, bytes) => {
    await expect(inspectPdf(await bytes())).rejects.toMatchObject({ problem: 'damaged' });
  });
});
