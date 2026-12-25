import { degrees, PDFDocument, StandardFonts, type PDFImage, type PDFPage } from '@cantoo/pdf-lib';
import { load } from './document';
import { numberMargins, numberSizes, type NumberSize, type Spot } from './options';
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
  const seen = seenSize(page);
  const drawnWidth = width * seen.width;
  const drawnHeight = (drawnWidth * image.height) / image.width;
  // La esquina de abajo a la izquierda de la imagen, como se ve. En otra página más baja no debe salirse.
  const down = Math.min(top * seen.height + drawnHeight, seen.height);
  page.drawImage(image, { ...toPage(page, left * seen.width, down), width: drawnWidth, height: drawnHeight });
}

const turnOf = (page: PDFPage) => ((page.getRotation().angle % 360) + 360) % 360;

/** Lo que mide la página como se ve, ya girada. */
function seenSize(page: PDFPage) {
  const { width, height } = page.getCropBox();
  return turnOf(page) % 180 ? { width: height, height: width } : { width, height };
}

/** Pasa un punto de la página como se ve, desde arriba a la izquierda, a las medidas del PDF, que empiezan abajo y no cuentan el giro. */
function toPage(page: PDFPage, across: number, down: number) {
  const box = page.getCropBox();
  const turn = turnOf(page);
  const [x, y] =
    turn === 90 ? [down, across]
    : turn === 180 ? [box.width - across, down]
    : turn === 270 ? [box.width - down, box.height - across]
    : [across, box.height - down];
  return { x: box.x + x, y: box.y + y, rotate: degrees(turn) };
}

export interface PageNumbers {
  /** Lo que se escribe en cada página. Vacío: nada. */
  labels: string[];
  spot: Spot;
  size: NumberSize;
}

/** Escribe los números como texto, no como imagen: se pueden buscar y seleccionar. */
export async function writeNumbers(bytes: Uint8Array, { labels, spot, size }: PageNumbers): Promise<Uint8Array> {
  const document = await load(bytes);
  const font = await document.embedFont(StandardFonts.Helvetica);
  for (const [index, page] of document.getPages().entries()) {
    const label = labels[index];
    if (!label) continue;
    const { width, height } = seenSize(page);
    const short = Math.min(width, height);
    const letter = numberSizes[size] * short;
    const free = width - font.widthOfTextAtSize(label, letter);
    const side = numberMargins.side * short;
    const across = spot.endsWith('left') ? side : spot.endsWith('right') ? free - side : free / 2;
    const middle = spot.startsWith('top') ? numberMargins.edge * short : height - numberMargins.edge * short;
    // Las cifras de Helvetica miden 0,7 de su letra: su base queda la mitad de eso por debajo del centro.
    page.drawText(label, { ...toPage(page, across, middle + letter * 0.35), size: letter, font });
  }
  return save(document);
}
