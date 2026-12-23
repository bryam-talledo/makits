import { orientationOf, orientationOnly, readExif, type Exif } from './tiff';

/**
 * Quita de una imagen todo lo que no hace falta para verla, sin volver a
 * comprimirla: los píxeles quedan idénticos. Se conserva solo lo conocido y
 * necesario; así, un dato que aún no existe tampoco se cuela.
 */
export interface CleanImage {
  type: 'image/jpeg' | 'image/png' | 'image/webp';
  bytes: Uint8Array<ArrayBuffer>;
  exif: Exif | null;
  /** Se quitó algo más que el Exif: textos de programas, comentarios u otras imágenes escondidas. */
  others: boolean;
  orientation: number;
}

/** Null si no es JPG, PNG ni WebP, o si está dañada. */
export function cleanImage(bytes: Uint8Array): CleanImage | null {
  try {
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return cleanJpeg(bytes);
    if (text(bytes, 1, 3) === 'PNG') return cleanPng(bytes);
    if (text(bytes, 0, 4) === 'RIFF' && text(bytes, 8, 4) === 'WEBP') return cleanWebp(bytes);
  } catch {
    // Un tamaño que apunta fuera del archivo: está cortado.
  }
  return null;
}

const text = (bytes: Uint8Array, at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length));
const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

function join(parts: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
}

const EXIF_MARK = 'Exif\0\0';

function cleanJpeg(bytes: Uint8Array): CleanImage | null {
  const view = viewOf(bytes);
  const kept: Uint8Array[] = [];
  let exif: Exif | null = null;
  let others = false;
  let at = 2;

  while (true) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1]!;
    if (marker === 0xff) { at++; continue; } // relleno
    if (marker === 0xd9) break;
    const end = at + 2 + view.getUint16(at + 2);
    if (end > bytes.length) return null;
    const label = text(bytes, at + 4, 12);
    const isApp = marker >= 0xe0 && marker <= 0xef;
    const needed =
      (marker === 0xe0 && label.startsWith('JFIF\0')) || // densidad
      (marker === 0xe2 && label.startsWith('ICC_PROFILE')) || // perfil de color
      (marker === 0xee && label.startsWith('Adobe')); // cómo se guardaron los colores

    if (marker === 0xe1 && label.startsWith(EXIF_MARK)) exif ??= readExif(bytes.subarray(at + 10, end));
    else if ((isApp && !needed) || marker === 0xfe) others = true;
    else kept.push(bytes.subarray(at, end));
    at = end;

    if (marker === 0xda) {
      // Tras este bloque van los píxeles, sin tamaño: acaban en el siguiente marcador de verdad.
      while (at < bytes.length && !(bytes[at] === 0xff && bytes[at + 1] !== 0 && !(bytes[at + 1]! >= 0xd0 && bytes[at + 1]! <= 0xd7))) at++;
      if (at >= bytes.length) return null;
      kept.push(bytes.subarray(end, at));
    }
  }
  // Algunos teléfonos pegan detrás un video u otra foto, con sus propios datos.
  if (at + 2 < bytes.length) others = true;

  const orientation = exif ? orientationOf(exif) : 1;
  const block = orientationOnly(orientation);
  const turn = orientation === 1 ? [] : [Uint8Array.from([0xff, 0xe1, 0, block.length + 8, ...EXIF_MARK].map(toByte)), block];
  return { type: 'image/jpeg', bytes: join([bytes.subarray(0, 2), ...turn, ...kept, Uint8Array.of(0xff, 0xd9)]), exif, others, orientation };
}

const toByte = (item: number | string) => (typeof item === 'string' ? item.charCodeAt(0) : item);

/** Los que cambian cómo se ve la imagen, animaciones incluidas. */
const PNG_CHUNKS = new Set('IHDR PLTE IDAT IEND tRNS gAMA cHRM sRGB iCCP sBIT bKGD hIST pHYs sPLT cICP mDCV cLLI acTL fcTL fdAT'.split(' '));

function cleanPng(bytes: Uint8Array): CleanImage | null {
  const view = viewOf(bytes);
  const kept = [bytes.subarray(0, 8)];
  let exif: Exif | null = null;
  let others = false;
  let at = 8;
  let name = '';
  while (name !== 'IEND') {
    const end = at + 12 + view.getUint32(at);
    if (end > bytes.length) return null;
    name = text(bytes, at + 4, 4);
    if (PNG_CHUNKS.has(name)) kept.push(bytes.subarray(at, end));
    else if (name === 'eXIf') exif = readExif(bytes.subarray(at + 8, end - 4));
    else others = true;
    at = end;
  }
  if (at < bytes.length) others = true;
  const orientation = exif ? orientationOf(exif) : 1;
  // Va detrás de la cabecera, que siempre es el primer bloque.
  if (orientation !== 1) kept.splice(2, 0, pngChunk('eXIf', orientationOnly(orientation)));
  return { type: 'image/png', bytes: join(kept), exif, others, orientation };
}

function pngChunk(name: string, data: Uint8Array): Uint8Array {
  const chunk = join([new Uint8Array(4), Uint8Array.from([...name].map(toByte)), data, new Uint8Array(4)]);
  const view = viewOf(chunk);
  view.setUint32(0, data.length);
  view.setUint32(chunk.length - 4, crc32(chunk.subarray(4, -4)));
  return chunk;
}

function crc32(bytes: Uint8Array): number {
  let crc = ~0;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

const WEBP_CHUNKS = new Set(['VP8 ', 'VP8L', 'VP8X', 'ALPH', 'ANIM', 'ANMF', 'ICCP']);
/** En el bloque VP8X, los avisos de que hay Exif y XMP. */
const WEBP_EXIF = 0x08;
const WEBP_XMP = 0x04;

function cleanWebp(bytes: Uint8Array): CleanImage | null {
  const view = viewOf(bytes);
  const total = 8 + view.getUint32(4, true);
  if (total > bytes.length) return null;
  const kept: Uint8Array[] = [];
  let exif: Exif | null = null;
  let others = total < bytes.length;
  let header: Uint8Array | undefined;
  for (let at = 12; at + 8 <= total; ) {
    const size = view.getUint32(at + 4, true);
    const end = at + 8 + size + (size % 2);
    if (at + 8 + size > total) return null;
    const name = text(bytes, at, 4);
    if (name === 'EXIF') {
      const data = bytes.subarray(at + 8, at + 8 + size);
      exif = readExif(text(data, 0, 6) === EXIF_MARK ? data.subarray(6) : data);
    } else if (!WEBP_CHUNKS.has(name)) others = true;
    else {
      const chunk = bytes.slice(at, end);
      if (name === 'VP8X') header = chunk;
      kept.push(chunk);
    }
    at = end;
  }
  if (!kept.length) return null;
  const orientation = exif ? orientationOf(exif) : 1;
  if (header) header[8]! &= ~(WEBP_EXIF | WEBP_XMP);
  // Sin VP8X los programas no buscan el Exif, así que tampoco la giraban.
  if (header && orientation !== 1) {
    header[8]! |= WEBP_EXIF;
    const block = orientationOnly(orientation);
    kept.push(Uint8Array.from([...'EXIF', block.length, 0, 0, 0].map(toByte)), block);
  }
  const result = join([bytes.slice(0, 12), ...kept]);
  viewOf(result).setUint32(4, result.length - 8, true);
  return { type: 'image/webp', bytes: result, exif, others, orientation };
}
