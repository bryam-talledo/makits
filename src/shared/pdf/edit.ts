import { degrees, PDFDocument, type PDFImage } from '@cantoo/pdf-lib';
import { load } from './document';
import { PdfError } from './problem';
import { removeUnused } from './unused';

// Estas funciones cambian el mismo PDF en vez de copiar sus páginas a otro: así
// conserva sus enlaces, marcadores y campos rellenables.

const save = (document: PDFDocument) => document.save({ objectsPerTick: Infinity, updateFieldAppearances: false });

/** `turns` dice cuántos grados gira cada página, en el sentido del reloj, sobre lo que ya tenía. */
export async function rotatePages(bytes: Uint8Array, turns: number[]): Promise<Uint8Array> {
  const document = await load(bytes);
  for (const [index, page] of document.getPages().entries()) {
    const turn = turns[index];
    if (turn) page.setRotation(degrees((((page.getRotation().angle + turn) % 360) + 360) % 360));
  }
  return save(document);
}

/** Con AES de 256 bits: sin la contraseña, el contenido no se puede leer. */
export async function protectPdf(bytes: Uint8Array, password: string): Promise<Uint8Array> {
  const document = await load(bytes);
  document.encrypt({ userPassword: password, ownerPassword: password });
  return save(document);
}

/** Falla con «password» si no es la contraseña. */
export async function unlockPdf(bytes: Uint8Array, password: string): Promise<Uint8Array> {
  let document: PDFDocument;
  try {
    document = await PDFDocument.load(bytes, { password, updateMetadata: false });
  } catch (error) {
    // La librería no tiene un tipo de error para esto: solo el mensaje.
    throw new PdfError(/password/i.test(String(error)) ? 'password' : 'damaged');
  }
  // Ya está descifrado, pero dentro queda la ficha del cifrado y otros programas lo creerían protegido.
  removeUnused(document.context);
  return save(document);
}

/** Dónde va una imagen, en partes de la página tal como se ve: de 0 a 1, desde arriba a la izquierda. */
export interface Stamp {
  /** Desde 0. */
  page: number;
  left: number;
  top: number;
  width: number;
}

/** Un PNG y todos los sitios donde va. */
export interface StampedImage {
  png: Uint8Array<ArrayBuffer>;
  stamps: Stamp[];
}

/** Pone cada imagen sobre las páginas que se digan. */
export async function stampPages(bytes: Uint8Array, images: StampedImage[]): Promise<Uint8Array> {
  const document = await load(bytes);
  for (const { png, stamps } of images) {
    const image = await document.embedPng(png);
    for (const stamp of stamps) drawStamp(document, image, stamp);
  }
  return save(document);
}

function drawStamp(document: PDFDocument, image: PDFImage, { page: index, left, top, width }: Stamp) {
  const page = document.getPage(index);
  const box = page.getCropBox();
  const turn = ((page.getRotation().angle % 360) + 360) % 360;
  const lying = turn === 90 || turn === 270;
  const [seenWidth, seenHeight] = lying ? [box.height, box.width] : [box.width, box.height];

  const drawnWidth = width * seenWidth;
  const drawnHeight = (drawnWidth * image.height) / image.width;
  // La esquina de abajo a la izquierda de la imagen, como se ve. En otra página más baja no debe salirse.
  const across = left * seenWidth;
  const down = Math.min(top * seenHeight + drawnHeight, seenHeight);
  // La misma esquina en las medidas del PDF, que empiezan abajo y no cuentan el giro.
  const [x, y] =
    turn === 90 ? [down, across]
    : turn === 180 ? [box.width - across, down]
    : turn === 270 ? [box.width - down, box.height - across]
    : [across, box.height - down];
  page.drawImage(image, { x: box.x + x, y: box.y + y, width: drawnWidth, height: drawnHeight, rotate: degrees(turn) });
}
