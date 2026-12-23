/**
 * Lo justo para leer un bloque Exif, que por dentro es un TIFF: una tabla de
 * etiquetas numeradas que a veces apunta a otras tablas, como la del GPS.
 */
export type Tags = Map<number, string | number[]>;

/** Bytes que ocupa cada tipo de dato: byte, texto, entero corto y largo, fracción, y los mismos con signo. */
const SIZES: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };
const EXIF_TABLE = 0x8769;
const GPS_TABLE = 0x8825;
const ORIENTATION = 0x0112;

export interface Exif {
  /** Cámara, programa, fecha… Reúne la tabla principal y la de la toma. */
  main: Tags;
  gps: Tags;
}

/** Nunca falla: si el bloque está dañado, devuelve lo que se pudo leer. */
export function readExif(bytes: Uint8Array): Exif {
  const main: Tags = new Map();
  const gps: Tags = new Map();
  try {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const little = view.getUint16(0) === 0x4949;
    readTable(view, view.getUint32(4, little), little, main);
    for (const [pointer, tags] of [[EXIF_TABLE, main], [GPS_TABLE, gps]] as const) {
      const offset = main.get(pointer)?.[0];
      if (typeof offset === 'number') readTable(view, offset, little, tags);
    }
  } catch {
    // Apunta fuera del bloque: vale lo leído hasta aquí.
  }
  return { main, gps };
}

function readTable(view: DataView, start: number, little: boolean, tags: Tags) {
  const count = view.getUint16(start, little);
  for (let index = 0; index < count; index++) {
    const entry = start + 2 + index * 12;
    const type = view.getUint16(entry + 2, little);
    const length = view.getUint32(entry + 4, little);
    const size = SIZES[type];
    if (!size || length > 65_535) continue;
    // Lo que ocupa cuatro bytes o menos va en la propia tabla.
    const at = size * length <= 4 ? entry + 8 : view.getUint32(entry + 8, little);
    if (at + size * length > view.byteLength) continue;
    tags.set(view.getUint16(entry, little), readValue(view, at, type, length, little));
  }
}

function readValue(view: DataView, at: number, type: number, length: number, little: boolean): string | number[] {
  if (type === 2) {
    const text = new TextDecoder().decode(new Uint8Array(view.buffer, view.byteOffset + at, length));
    return text.split('\0')[0]!.trim();
  }
  return Array.from({ length }, (_, index) => {
    const place = at + index * SIZES[type]!;
    if (type === 3) return view.getUint16(place, little);
    if (type === 4) return view.getUint32(place, little);
    if (type === 9) return view.getInt32(place, little);
    if (type === 5) return view.getUint32(place, little) / view.getUint32(place + 4, little);
    if (type === 10) return view.getInt32(place, little) / view.getInt32(place + 4, little);
    return view.getUint8(place);
  });
}

/** Cómo hay que girar la foto para verla derecha: 1 es tal cual. */
export function orientationOf({ main }: Exif): number {
  const value = main.get(ORIENTATION)?.[0];
  return typeof value === 'number' && value >= 1 && value <= 8 ? value : 1;
}

/** Un bloque Exif que solo dice cómo girar la foto. */
export function orientationOnly(orientation: number): Uint8Array {
  return Uint8Array.from([
    0x4d, 0x4d, 0, 42, 0, 0, 0, 8, // TIFF, y su tabla empieza en el byte 8
    0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, // una sola etiqueta
    0, 0, 0, 0, // no hay más tablas
  ]);
}
