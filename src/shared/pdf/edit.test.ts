import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodePDFRawStream, degrees, PDFArray, PDFDocument, PDFName, type PDFRawStream } from '@cantoo/pdf-lib';
import { compressPdf, undoFilters, type Picture } from './compress';
import { inspectPdf } from './document';
import { protectPdf, rotatePages, stampPages, unlockPdf, writeNumbers } from './edit';

async function makePdf(turns: number[], prepare: (document: PDFDocument) => unknown = () => {}) {
  const document = await PDFDocument.create();
  for (const turn of turns) document.addPage([200, 400]).setRotation(degrees(turn));
  await prepare(document);
  return document.save();
}
const open = (bytes: Uint8Array) => PDFDocument.load(bytes, { updateMetadata: false });

describe('rotatePages', () => {
  it('suma el giro al que ya tenía cada página', async () => {
    const result = await open(await rotatePages(await makePdf([0, 90, 270, 0]), [90, 270, 180, 0]));
    expect(result.getPages().map((page) => page.getRotation().angle)).toEqual([90, 0, 90, 0]);
  });

  it('conserva los campos rellenables', async () => {
    const bytes = await makePdf([0], (document) => document.getForm().createTextField('nombre').addToPage(document.getPage(0)));
    expect(await inspectPdf(await rotatePages(bytes, [90]))).toMatchObject({ form: true });
  });
});

describe('contraseñas', () => {
  it('protege un PDF y lo vuelve a abrir solo con su contraseña', async () => {
    const locked = await protectPdf(await makePdf([0, 0]), 'cláve ñ');
    await expect(inspectPdf(locked)).rejects.toMatchObject({ problem: 'encrypted' });
    await expect(unlockPdf(locked, 'otra')).rejects.toMatchObject({ problem: 'password' });
    expect(await inspectPdf(await unlockPdf(locked, 'cláve ñ'))).toMatchObject({ pages: 2 });
  });

  it('distingue un PDF dañado de una contraseña equivocada', () =>
    expect(unlockPdf(new TextEncoder().encode('no soy un pdf'), 'x')).rejects.toMatchObject({ problem: 'damaged' }));
});

describe('stampPages', () => {
  it('pone la imagen donde se ve, aunque la página esté girada', async () => {
    const png = new Uint8Array(readFileSync('public/favicon.png')); // cuadrada
    // Un cuadro de la mitad del ancho, pegado arriba a la izquierda de lo que se ve.
    const stamps = [0, 1, 2, 3].map((page) => ({ page, left: 0, top: 0, width: 0.5 }));
    const result = await open(await stampPages(await makePdf([0, 90, 180, 270]), [{ png, stamps }]));
    // Lo último que se dibuja en cada página: a dónde se mueve la imagen y cuánto gira.
    const places = result.getPages().map(({ node }) => {
      const contents = node.lookup(PDFName.of('Contents'), PDFArray);
      const last = contents.lookup(contents.size() - 1) as PDFRawStream;
      const text = new TextDecoder().decode(decodePDFRawStream(last).decode());
      const [move, turn] = [...text.matchAll(/^(.+) cm$/gm)].map((match) => match[1]!.split(' ').map((value) => Math.round(Number(value)) + 0));
      return [move!.slice(4), turn!.slice(0, 2)];
    });
    // Página de 200 × 400. La esquina de abajo a la izquierda de la imagen, y su giro (coseno y seno).
    expect(places).toEqual([
      [[0, 300], [1, 0]],
      [[200, 0], [0, 1]],
      [[200, 100], [-1, 0]],
      [[0, 400], [0, -1]],
    ]);
  });
});

describe('writeNumbers', () => {
  /** Dónde empieza el texto de cada página y cuánto gira (coseno y seno). Null si no tiene. */
  const written = async (bytes: Uint8Array) =>
    (await open(bytes)).getPages().map(({ node }) => {
      const contents = node.lookupMaybe(PDFName.of('Contents'), PDFArray);
      const text = contents ? new TextDecoder().decode(decodePDFRawStream(contents.lookup(contents.size() - 1) as PDFRawStream).decode()) : '';
      const values = /^(.+) Tm$/m.exec(text)?.[1]!.split(' ').map((value) => Math.round(Number(value)) + 0);
      return values ? [values.slice(4), values.slice(0, 2)] : null;
    });

  it('escribe donde se ve, aunque la página esté girada, y se salta las vacías', async () => {
    const bytes = await makePdf([0, 90, 180, 270, 0]);
    // Lado corto de 200: a 14 del borde izquierdo y con la línea a 10 del de arriba.
    expect(await written(await writeNumbers(bytes, { labels: ['1', '2', '3', '4', ''], spot: 'top-left', size: 'normal' }))).toEqual([
      [[14, 389], [1, 0]],
      [[11, 14], [0, 1]],
      [[186, 11], [-1, 0]],
      [[189, 386], [0, -1]],
      null,
    ]);
  });

  it('a la derecha, un número largo termina en el mismo margen', async () => {
    const [short, long] = await Promise.all(['1', '1 / 100'].map(async (label) =>
      (await written(await writeNumbers(await makePdf([0]), { labels: [label], spot: 'bottom-right', size: 'large' })))[0]![0]!));
    expect(short![1]).toBe(8);
    expect(long![1]).toBe(8);
    expect(long![0]).toBeLessThan(short![0]! - 10);
  });
});

describe('compressPdf', () => {
  const jpeg = new Uint8Array(20_000).fill(7);
  const withImage = (dict: Record<string, unknown>, contents = jpeg) =>
    makePdf([0], ({ context }) => {
      const image = context.stream(contents, { Type: 'XObject', Subtype: 'Image', Width: 100, Height: 100, BitsPerComponent: 8, Filter: 'DCTDecode', ColorSpace: 'DeviceRGB', ...dict } as never);
      context.trailerInfo.Info = context.register(context.obj({ Image: context.register(image) } as never));
    });
  const asked: Picture[] = [];
  const small = async (picture: Picture) => {
    asked.push(picture);
    return { bytes: new Uint8Array(500), width: 50, height: 50 };
  };

  it('cambia una imagen por otra más ligera', async () => {
    const bytes = await withImage({});
    expect((await compressPdf(bytes, 'medium', small)).length).toBeLessThan(bytes.length - 15_000);
  });

  it('no toca las que podrían verse mal ni las que no mejoran', async () => {
    for (const dict of [{ ColorSpace: 'DeviceCMYK' }, { Decode: [1, 0, 1, 0, 1, 0] }, { ImageMask: true }]) {
      asked.length = 0;
      await compressPdf(await withImage(dict), 'strong', small);
      expect(asked).toEqual([]);
    }
    const bytes = await withImage({});
    const same = await compressPdf(bytes, 'light', async () => ({ bytes: new Uint8Array(19_000), width: 100, height: 100 }));
    expect(same.length).toBeGreaterThan(20_000);
  });

  it('tira lo que ya no se usa', async () => {
    const bytes = await makePdf([0], ({ context }) => context.register(context.stream(jpeg)));
    expect(bytes.length).toBeGreaterThan(20_000);
    expect((await compressPdf(bytes, 'light', small)).length).toBeLessThan(2000);
  });
});

it('deshace los cinco filtros de fila de un PNG', () => {
  const rows = [[0, 10, 20, 30], [1, 10, 5, 5], [2, 1, 1, 1], [3, 10, 10, 10], [4, 1, 1, 1]].flat();
  // Copia, izquierda, arriba, media y Paeth.
  expect([...undoFilters(new Uint8Array(rows), 3, 5, 1)]).toEqual([10, 20, 30, 10, 15, 20, 11, 16, 21, 15, 25, 33, 16, 26, 34]);
});
