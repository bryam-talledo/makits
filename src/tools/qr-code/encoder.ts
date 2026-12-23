/**
 * Un código QR sin librerías, según la norma ISO/IEC 18004. Todo se guarda en
 * modo «byte», en UTF-8: sirve para cualquier texto, con tildes y emojis.
 *
 * De la norma salen las dos tablas. Cada posición es una versión, de la 1 (21
 * cuadritos por lado) a la 40 (177).
 */
type Level = 'M' | 'Q';

/** Bytes de corrección de cada bloque. */
const CORRECTION: Record<Level, number[]> = {
  M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
  Q: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
};
/** En cuántos bloques se reparten los datos. */
const BLOCKS: Record<Level, number[]> = {
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
  Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
};
const LEVEL_BITS: Record<Level, number> = { M: 0, Q: 3 };

const VERSIONS = 40;

/** Fila por fila: true es oscuro. No incluye el margen blanco. */
export type Matrix = boolean[][];

/** Null si el texto no cabe ni en el código más grande. */
export function encodeQr(text: string): Matrix | null {
  const data = new TextEncoder().encode(text);
  for (let version = 1; version <= VERSIONS; version++) {
    if (!fits(data.length, version, 'M')) continue;
    // Si en el mismo tamaño cabe más corrección, se aprovecha: aguanta más manchas y reflejos.
    const level = fits(data.length, version, 'Q') ? 'Q' : 'M';
    return draw(version, level, addCorrection(toBytes(data, version, level), version, level));
  }
  return null;
}

/** Cuadritos que quedan para datos y corrección, sin las marcas fijas. */
function freeModules(version: number) {
  const marks = version > 1 ? Math.floor(version / 7) + 2 : 0;
  const size = version * 4 + 17;
  let free = size * size - 3 * 64 - 2 * (size - 16) - 31;
  if (marks) free -= (marks * marks - 3) * 25 - (marks - 2) * 2 * 5;
  return version >= 7 ? free - 36 : free;
}

const capacity = (version: number, level: Level) =>
  Math.floor(freeModules(version) / 8) - CORRECTION[level][version - 1]! * BLOCKS[level][version - 1]!;

const countBits = (version: number) => (version < 10 ? 8 : 16);
const fits = (length: number, version: number, level: Level) =>
  length < 2 ** countBits(version) && 4 + countBits(version) + length * 8 <= capacity(version, level) * 8;

function toBytes(data: Uint8Array, version: number, level: Level): Uint8Array {
  const bytes = new Uint8Array(capacity(version, level));
  let at = 0;
  const push = (value: number, length: number) => {
    for (let bit = length - 1; bit >= 0; bit--, at++) if ((value >> bit) & 1) bytes[at >> 3]! |= 0x80 >> (at & 7);
  };
  push(0b0100, 4); // modo byte
  push(data.length, countBits(version));
  for (const byte of data) push(byte, 8);
  at = Math.min(at + 4, bytes.length * 8); // final
  // Lo que sobra se rellena con estos dos bytes, que manda la norma.
  for (let index = Math.ceil(at / 8), first = true; index < bytes.length; index++, first = !first) bytes[index] = first ? 0xec : 0x11;
  return bytes;
}

/** Multiplica en el campo de 256 elementos que usa la corrección de errores. */
export function multiply(a: number, b: number): number {
  let result = 0;
  for (let bit = 7; bit >= 0; bit--) {
    result = (result << 1) ^ ((result >> 7) * 0x11d);
    result ^= ((b >> bit) & 1) * a;
  }
  return result;
}

/** Corrección de Reed-Solomon: el resto de dividir los datos entre un polinomio. */
function correctionOf(data: Uint8Array, length: number): Uint8Array {
  const divisor = new Uint8Array(length);
  divisor[length - 1] = 1;
  let root = 1;
  for (let i = 0; i < length; i++) {
    for (let j = 0; j < length; j++) divisor[j] = multiply(divisor[j]!, root) ^ (divisor[j + 1] ?? 0);
    root = multiply(root, 2);
  }
  const rest = new Uint8Array(length);
  for (const byte of data) {
    const factor = byte ^ rest[0]!;
    rest.copyWithin(0, 1);
    rest[length - 1] = 0;
    for (let i = 0; i < length; i++) rest[i]! ^= multiply(divisor[i]!, factor);
  }
  return rest;
}

/** Reparte los datos en bloques y los intercala: una mancha daña un poco de cada uno, y no uno entero. */
function addCorrection(data: Uint8Array, version: number, level: Level): number[] {
  const count = BLOCKS[level][version - 1]!;
  const correction = CORRECTION[level][version - 1]!;
  const shortLength = Math.floor(data.length / count);
  const shortBlocks = count - (data.length % count);
  const blocks: Uint8Array[] = [];
  for (let index = 0, at = 0; index < count; index++) {
    const length = shortLength + (index < shortBlocks ? 0 : 1);
    blocks.push(data.subarray(at, at + length));
    at += length;
  }
  const corrections = blocks.map((block) => correctionOf(block, correction));
  const result: number[] = [];
  for (const [parts, length] of [[blocks, shortLength + 1], [corrections, correction]] as const) {
    for (let i = 0; i < length; i++) for (const part of parts) if (i < part.length) result.push(part[i]!);
  }
  return result;
}

/** Las ocho formas de invertir cuadritos. Se usa la que deja menos zonas lisas o confusas. */
const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function draw(version: number, level: Level, bytes: number[]): Matrix {
  const size = version * 4 + 17;
  const matrix: Matrix = Array.from({ length: size }, () => Array(size).fill(false));
  /** Lo que ya tiene su sitio y no lleva datos. */
  const fixed: Matrix = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    matrix[y]![x] = dark;
    fixed[y]![x] = true;
  };

  // Las líneas de puntos que marcan el tamaño de cada cuadrito.
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  // Los tres cuadrados grandes de las esquinas, con su borde blanco.
  for (const [centerX, centerY] of [[3, 3], [size - 4, 3], [3, size - 4]] as const) {
    for (let y = -4; y <= 4; y++) {
      for (let x = -4; x <= 4; x++) {
        const distance = Math.max(Math.abs(x), Math.abs(y));
        set(centerX + x, centerY + y, distance !== 2 && distance !== 4);
      }
    }
  }
  // Los cuadrados pequeños, que ayudan a enderezar la foto.
  const marks = marksOf(version, size);
  for (const [i, centerY] of marks.entries()) {
    for (const [j, centerX] of marks.entries()) {
      const last = marks.length - 1;
      if ((i === 0 && (j === 0 || j === last)) || (i === last && j === 0)) continue;
      for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(centerX + x, centerY + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
    }
  }
  drawFormat(set, size, level, 0);
  drawVersion(set, size, version);

  // Los datos suben y bajan en zigzag, de dos en dos columnas, desde la derecha.
  let at = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const y = ((right + 1) & 2) === 0 ? size - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (fixed[y]![x] || at >= bytes.length * 8) continue;
        matrix[y]![x] = ((bytes[at >> 3]! >> (7 - (at & 7))) & 1) === 1;
        at++;
      }
    }
  }

  const flip = (mask: number) => {
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y]![x] && MASKS[mask]!(x, y)) matrix[y]![x] = !matrix[y]![x];
  };
  let best = 0;
  let lowest = Infinity;
  for (let mask = 0; mask < MASKS.length; mask++) {
    flip(mask);
    drawFormat(set, size, level, mask);
    const penalty = penaltyOf(matrix);
    if (penalty < lowest) [best, lowest] = [mask, penalty];
    flip(mask);
  }
  flip(best);
  drawFormat(set, size, level, best);
  return matrix;
}

function marksOf(version: number, size: number): number[] {
  if (version === 1) return [];
  const count = Math.floor(version / 7) + 2;
  const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (count * 2 - 2)) * 2;
  return [6, ...Array.from({ length: count - 1 }, (_, index) => size - 7 - (count - 2 - index) * step)];
}

type Set = (x: number, y: number, dark: boolean) => void;
const bit = (value: number, index: number) => ((value >> index) & 1) === 1;

/** Qué corrección y qué máscara se usó, dos veces y con su propia corrección. */
function drawFormat(set: Set, size: number, level: Level, mask: number) {
  const data = (LEVEL_BITS[level] << 3) | mask;
  let rest = data;
  for (let i = 0; i < 10; i++) rest = (rest << 1) ^ ((rest >> 9) * 0x537);
  const bits = ((data << 10) | rest) ^ 0x5412;
  for (let i = 0; i <= 5; i++) set(8, i, bit(bits, i));
  set(8, 7, bit(bits, 6));
  set(8, 8, bit(bits, 7));
  set(7, 8, bit(bits, 8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(bits, i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(bits, i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(bits, i));
  set(8, size - 8, true);
}

/** Desde la versión 7, el tamaño también va escrito. */
function drawVersion(set: Set, size: number, version: number) {
  if (version < 7) return;
  let rest = version;
  for (let i = 0; i < 12; i++) rest = (rest << 1) ^ ((rest >> 11) * 0x1f25);
  const bits = (version << 12) | rest;
  for (let i = 0; i < 18; i++) {
    const [a, b] = [size - 11 + (i % 3), Math.floor(i / 3)];
    set(a, b, bit(bits, i));
    set(b, a, bit(bits, i));
  }
}

/** Lo que confunde a un lector: filas de un solo color, bloques lisos, falsas esquinas y mucho negro o mucho blanco. */
function penaltyOf(matrix: Matrix): number {
  const size = matrix.length;
  let penalty = 0;
  let dark = 0;
  for (const sideways of [false, true]) {
    const at = (line: number, i: number) => (sideways ? matrix[i]![line]! : matrix[line]![i]!);
    for (let line = 0; line < size; line++) {
      let run = 0;
      let history = 0;
      for (let i = 0; i < size; i++) {
        run = i && at(line, i) === at(line, i - 1) ? run + 1 : 1;
        if (run === 5) penalty += 3;
        else if (run > 5) penalty += 1;
        // Los últimos 11 cuadritos: oscuro, claro, tres oscuros, claro y oscuro, con cuatro claros a un lado.
        history = ((history << 1) | Number(at(line, i))) & 0x7ff;
        if (i >= 10 && (history === 0x05d || history === 0x5d0)) penalty += 40;
      }
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const color = matrix[y]![x];
      if (color) dark++;
      if (x && y && color === matrix[y]![x - 1] && color === matrix[y - 1]![x] && color === matrix[y - 1]![x - 1]) penalty += 3;
    }
  }
  return penalty + Math.floor(Math.abs((dark * 20) / (size * size) - 10)) * 10;
}
