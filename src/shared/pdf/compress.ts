import {
  decodePDFRawStream, PDFArray, PDFDict, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFStream, type PDFObject,
} from '@cantoo/pdf-lib';
import { load } from './document';
import type { Strength } from '../compression/levels';
import { removeUnused } from './unused';

export interface Limits {
  /** Lado mayor de cada imagen, en píxeles. */
  longest: number;
  /** De 0 a 1. */
  quality: number;
}

/** En una hoja A4 completa son unos 200, 140 y 95 puntos por pulgada. */
const LIMITS: Record<Strength, Limits> = {
  light: { longest: 2400, quality: 0.8 },
  medium: { longest: 1650, quality: 0.65 },
  strong: { longest: 1100, quality: 0.5 },
};

export type Picture =
  | { jpeg: Uint8Array }
  /** Sin comprimir: `channels` bytes por píxel, 1 en grises y 3 en color. */
  | { pixels: Uint8Array; width: number; height: number; channels: 1 | 3 };

/** Vuelve a guardar una imagen como JPG en color. Null si no sabe. */
export type Recompress = (picture: Picture, limits: Limits) => Promise<{ bytes: Uint8Array; width: number; height: number } | null>;

/** Por debajo de esto, lo que se ahorra no paga lo que se pierde. */
const SMALLEST = 12_000;

const name = PDFName.of;

/**
 * Reduce las imágenes, que es lo que pesa en casi todos los PDF, y tira lo que
 * ya no se usa. El texto y los dibujos no se tocan: siguen nítidos y se pueden
 * seleccionar. `onProgress` va de 0 a 1.
 */
export async function compressPdf(
  bytes: Uint8Array,
  strength: Strength,
  recompress: Recompress,
  onProgress: (done: number) => void = () => {},
): Promise<Uint8Array> {
  const document = await load(bytes);
  const { context } = document;
  removeUnused(context);

  const objects = context.enumerateIndirectObjects();
  const masks = new Set(objects.flatMap(([, object]) => (object instanceof PDFRawStream ? [object.dict.get(name('SMask')), object.dict.get(name('Mask'))] : [])));
  const images = objects.filter(
    (entry): entry is [PDFRef, PDFRawStream] =>
      entry[1] instanceof PDFRawStream && entry[1].dict.lookup(name('Subtype')) === name('Image') && !masks.has(entry[0]),
  );

  for (const [index, [ref, stream]] of images.entries()) {
    onProgress(index / (images.length + 1));
    // Una imagen rara se queda como está: lo demás se puede aprovechar igual.
    const smaller = await shrinkImage(stream, LIMITS[strength], recompress).catch(() => null);
    if (smaller) context.assign(ref, smaller);
  }
  onProgress(images.length / (images.length + 1));
  return document.save({ objectsPerTick: Infinity, updateFieldAppearances: false });
}

async function shrinkImage({ dict, contents }: PDFRawStream, limits: Limits, recompress: Recompress): Promise<PDFRawStream | null> {
  if (contents.length < SMALLEST) return null;
  // Recortes por color, colores invertidos y máscaras: cambiarlos rompería cómo se ve.
  if (['ImageMask', 'Decode', 'Mask'].some((key) => dict.has(name(key)))) return null;
  if (dict.lookup(name('SMask')) instanceof PDFStream && dict.lookup(name('SMask'), PDFStream).dict.has(name('Matte'))) return null;
  const channels = channelsOf(dict.lookup(name('ColorSpace')));
  if (!channels) return null;

  const picture = readPicture(dict, contents, channels);
  const result = picture && (await recompress(picture, limits));
  if (!result || result.bytes.length > contents.length * 0.9) return null;

  const next = dict.clone();
  next.delete(name('DecodeParms'));
  next.set(name('Filter'), name('DCTDecode'));
  next.set(name('BitsPerComponent'), PDFNumber.of(8));
  next.set(name('Width'), PDFNumber.of(result.width));
  next.set(name('Height'), PDFNumber.of(result.height));
  if (channels === 1) next.set(name('ColorSpace'), name('DeviceRGB'));
  return PDFRawStream.of(next, result.bytes);
}

/** Cuántos valores lleva cada píxel. 0 si es de los que no se tocan, como los colores de imprenta. */
function channelsOf(space: PDFObject | undefined): 0 | 1 | 3 {
  if (space === name('DeviceRGB')) return 3;
  if (space === name('DeviceGray')) return 1;
  if (!(space instanceof PDFArray)) return 0;
  const family = space.lookup(0);
  if (family === name('CalRGB')) return 3;
  if (family === name('CalGray')) return 1;
  if (family !== name('ICCBased')) return 0;
  const count = space.lookup(1, PDFStream).dict.lookup(name('N'), PDFNumber).asNumber();
  return count === 1 || count === 3 ? count : 0;
}

function readPicture(dict: PDFDict, contents: Uint8Array, channels: 1 | 3): Picture | null {
  let filter = dict.lookup(name('Filter'));
  if (filter instanceof PDFArray && filter.size() === 1) filter = filter.lookup(0);
  if (filter === name('DCTDecode')) return { jpeg: contents };
  if (filter !== name('FlateDecode') || dict.lookup(name('BitsPerComponent'), PDFNumber).asNumber() !== 8) return null;

  const [width, height] = [dict.lookup(name('Width'), PDFNumber).asNumber(), dict.lookup(name('Height'), PDFNumber).asNumber()];
  let options = dict.lookup(name('DecodeParms'));
  if (options instanceof PDFArray) options = options.lookup(0);
  const predictor = options instanceof PDFDict ? (options.lookupMaybe(name('Predictor'), PDFNumber)?.asNumber() ?? 1) : 1;
  const data = decodePDFRawStream(PDFRawStream.of(dict, contents)).decode();
  const pixels = predictor === 1 ? data : predictor >= 10 ? undoFilters(data, width * channels, height, channels) : null;
  return pixels && pixels.length >= width * height * channels ? { pixels, width, height, channels } : null;
}

/** Cada fila de un PNG guarda la diferencia con sus vecinos y empieza diciendo con cuáles. */
export function undoFilters(data: Uint8Array, rowLength: number, rows: number, step: number): Uint8Array {
  const result = new Uint8Array(rowLength * rows);
  for (let row = 0; row < rows; row++) {
    const kind = data[row * (rowLength + 1)];
    const from = row * (rowLength + 1) + 1;
    const to = row * rowLength;
    for (let i = 0; i < rowLength; i++) {
      const left = i >= step ? result[to + i - step]! : 0;
      const up = row ? result[to + i - rowLength]! : 0;
      const corner = row && i >= step ? result[to + i - rowLength - step]! : 0;
      const guess =
        kind === 1 ? left
        : kind === 2 ? up
        : kind === 3 ? (left + up) >> 1
        : kind === 4 ? closest(left, up, corner)
        : 0;
      result[to + i] = data[from + i]! + guess;
    }
  }
  return result;
}

function closest(left: number, up: number, corner: number) {
  const target = left + up - corner;
  const [toLeft, toUp, toCorner] = [Math.abs(target - left), Math.abs(target - up), Math.abs(target - corner)];
  if (toLeft <= toUp && toLeft <= toCorner) return left;
  return toUp <= toCorner ? up : corner;
}
