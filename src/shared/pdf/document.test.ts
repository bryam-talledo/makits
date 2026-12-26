import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { degrees, PDFDocument, PDFName, PDFPageLeaf, PDFString } from '@cantoo/pdf-lib';
import { createFromImages, extractPages, inspectPdf, mergePdfs } from './document';
import type { PageSize } from './options';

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
    expect(await inspectPdf(await makePdf([1, 2, 3]))).toMatchObject({ pages: 3, signed: false, form: false });
  });

  it('dice la forma de cada página tal como se ve: girada y recortada', async () => {
    const document = await PDFDocument.create();
    document.addPage([200, 400]);
    document.addPage([200, 400]).setRotation(degrees(90));
    document.addPage([200, 400]).setCropBox(0, 0, 200, 100);
    expect((await inspectPdf(await document.save())).shapes).toEqual([0.5, 2, 2]);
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

describe('extractPages', () => {
  it('crea un PDF por parte, con las páginas en el orden pedido', async () => {
    const parts = await extractPages(await makePdf([101, 102, 103, 104]), [[2, 0], [3]]);
    expect(await Promise.all(parts.map(widthsOf))).toEqual([[103, 101], [104]]);
  });

  it('no se lleva escondidas las páginas que quedaron fuera', async () => {
    const document = await PDFDocument.create();
    const [first, second] = [document.addPage([101, 400]), document.addPage([102, 400])];
    second.drawText('Secreto');
    const link = (extra: object) =>
      document.context.register(document.context.obj({ Type: 'Annot', Subtype: 'Link', Rect: [0, 0, 9, 9], P: second.ref, ...extra }));
    first.node.set(
      PDFName.of('Annots'),
      document.context.obj([
        link({ Dest: [second.ref, 'Fit'] }),
        link({ A: { S: 'GoTo', D: [second.ref, 'Fit'] } }),
        link({ A: { S: 'URI', URI: PDFString.of('https://example.com') } }),
      ]),
    );
    const field = document.getForm().createTextField('nombre');
    field.addToPage(first);
    field.addToPage(second);

    const [bytes] = await extractPages(await document.save(), [[0]]);
    const result = await PDFDocument.load(bytes!);
    const leaves = result.context.enumerateIndirectObjects().filter(([, object]) => object instanceof PDFPageLeaf);
    expect(leaves).toHaveLength(1);
    // Se conservan el enlace a la web y el campo.
    expect(result.getPage(0).node.Annots()!.size()).toBe(2);
  });
});

describe('createFromImages', () => {
  const png = new Uint8Array(readFileSync('public/favicon.png'));
  const sizesOf = async (size: PageSize, margin: boolean, count = 1) => {
    const bytes = await createFromImages(Array.from({ length: count }, () => ({ type: 'png' as const, bytes: png })), { size, margin });
    return (await PDFDocument.load(bytes)).getPages().map((page) => Object.values(page.getSize()).map(Math.round));
  };

  it('pone una página por imagen, del papel elegido', async () => {
    expect(await sizesOf('a4', true, 2)).toEqual([[595, 842], [595, 842]]);
    expect(await sizesOf('letter', false)).toEqual([[612, 792]]);
  });

  it('puede medir lo mismo que la imagen', async () => {
    const width = new DataView(png.buffer).getUint32(16);
    expect(await sizesOf('image', true)).toEqual([[Math.round(width * 0.75), Math.round(width * 0.75)]]);
  });

  it('gira solo la página de la imagen girada', async () => {
    for (const size of ['a4', 'image'] as const) {
      const bytes = await createFromImages([{ type: 'png', bytes: png, turn: 90 }, { type: 'png', bytes: png }], { size, margin: true });
      expect((await PDFDocument.load(bytes)).getPages().map((page) => page.getRotation().angle)).toEqual([90, 0]);
    }
  });
});
