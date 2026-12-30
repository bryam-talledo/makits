import type { Matrix } from './encoder';
import { MARGIN } from './processor';

type Color = [number, number, number];

/**
 * La ciudad por piezas: cajas de lado recto.
 *
 * El truco: los edificios son el código. Donde hay cuadritos oscuros se levanta
 * un edificio, con la fachada clara y el techo oscuro, y lo demás son calles
 * claras. De lado se ve una ciudad; justo desde arriba no se ven ni las
 * fachadas ni las alturas, y queda el código.
 */
export interface Box {
  /** Centro de la base. El eje `y` va hacia arriba. */
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  /** De 0 a 1. */
  wall: Color;
  roof: Color;
  windows: boolean;
}

export interface City {
  boxes: Box[];
  /** Árboles, pista, autos y azoteas: solo se ven de lado. */
  extras: Box[];
  /** Medio lado del suelo, con el margen del código. */
  half: number;
  /** De lo más hondo del suelo a la punta de la antena más alta. */
  bottom: number;
  top: number;
}

const hex = (value: string) => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16) / 255) as Color;

const GROUND = { wall: hex('#c9b3f7'), roof: hex('#f7f3ff'), height: 1.6 };
/** Fachada y techo. Los techos son oscuros a propósito: para un lector tienen que contrastar con la calle. */
const PAINTS = [
  ['#ff9d7a', '#5a2316'],
  ['#8fd3c1', '#143f36'],
  ['#8fb8f5', '#1c3263'],
  ['#ffd36e', '#4d3a0c'],
  ['#c9b3f7', '#33235e'],
  ['#ffb3c7', '#5c1f38'],
].map(([wall, roof]) => ({ wall: hex(wall!), roof: hex(roof!) }));

/** Un número de 0 a 1 siempre igual para el mismo sitio: la ciudad no cambia cada vez que se dibuja. */
function noise(x: number, z: number): number {
  const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

const CAR_PAINTS = ['#ff7a66', '#ffd36e', '#5b8def', '#ffffff'];
/** A cuántos cuadritos del código, ya en el margen, van la pista y la fila de árboles. */
const [ROAD, PARK] = [2, MARGIN];

/**
 * Lo que adorna la ciudad. Va aparte de los edificios porque no es parte del
 * código: se encoge hasta desaparecer al mirar desde arriba. En el suelo solo
 * ocupa calles y margen, nunca un cuadrito oscuro.
 */
function decorate(matrix: Matrix, buildings: Box[]): Box[] {
  const size = matrix.length;
  const middle = size / 2;
  const extras: Box[] = [];
  const add = (x: number, y: number, z: number, width: number, height: number, depth: number, color: string) =>
    extras.push({ x, y, z, width, height, depth, wall: hex(color), roof: hex(color), windows: false });
  const tree = (x: number, z: number, scale: number) => {
    add(x, 0, z, 0.16, 0.5 * scale, 0.16, '#8a5a44');
    add(x, 0.45 * scale, z, 0.75 * scale, 0.7 * scale, 0.75 * scale, noise(x, z) > 0.5 ? '#5cbf8a' : '#7ed39b');
    add(x, 1.1 * scale, z, 0.45 * scale, 0.45 * scale, 0.45 * scale, '#9ce0b0');
  };

  for (let z = -MARGIN; z < size + MARGIN; z++) {
    for (let x = -MARGIN; x < size + MARGIN; x++) {
      const [centerX, centerZ] = [x + 0.5 - middle, z + 0.5 - middle];
      /** Cuántos cuadritos fuera del código está; 0 o menos, dentro. */
      const out = Math.max(-x, -z, x - size + 1, z - size + 1);
      if (out <= 0) {
        if (!matrix[z]![x] && noise(x * 5, z * 3) > 0.86) tree(centerX, centerZ, 0.85);
      } else if (out === PARK) {
        if ((x + z) % 2 === 0) tree(centerX, centerZ, 1.25);
      } else if (out === ROAD) {
        add(centerX, 0, centerZ, 1, 0.05, 1, '#b9a8e0');
        if (noise(x * 2, z * 9) <= 0.8) continue;
        // Cada auto mira a lo largo de su tramo de pista.
        const across = z < 0 || z >= size;
        const paint = CAR_PAINTS[Math.floor(noise(x, z * 2) * CAR_PAINTS.length)]!;
        add(centerX, 0.08, centerZ, across ? 1.3 : 0.65, 0.45, across ? 0.65 : 1.3, paint);
        add(centerX, 0.52, centerZ, across ? 0.7 : 0.55, 0.32, across ? 0.55 : 0.7, '#3d3560');
      }
    }
  }

  // Tanques y jardines en las azoteas bajas y anchas.
  for (const { x, y, z, width, height, depth, windows } of buildings) {
    if (!windows || y !== 0 || width * depth < 2 || height > 7) continue;
    if (noise(x, z) > 0.45) add(x + width * 0.18, height, z - depth * 0.15, 0.5, 0.45, 0.5, '#e9e4f7');
    else add(x, height, z, width * 0.7, 0.18, depth * 0.7, '#6cc28f');
  }
  return extras;
}

/** Lado de los tres cuadrados grandes de las esquinas. */
const CORNER = 7;

export function buildCity(matrix: Matrix): City {
  const size = matrix.length;
  const middle = size / 2;
  const tallest = Math.min(size * 0.42, 8 + size * 0.2);
  const side = size + MARGIN * 2;
  const boxes: Box[] = [{ ...GROUND, x: 0, y: -GROUND.height, z: 0, width: side, depth: side, windows: false }];

  /** En cuál de las tres esquinas está un cuadrito, o -1. */
  const cornerOf = (x: number, z: number) =>
    [[0, 0], [size - CORNER, 0], [0, size - CORNER]].findIndex(([left, top]) => x >= left! && x < left! + CORNER && z >= top! && z < top! + CORNER);

  const built = matrix.map((row) => row.map(() => false));
  for (let z = 0; z < size; z++) {
    for (let x = 0; x < size; x++) {
      if (!matrix[z]![x] || built[z]![x]) continue;
      // Junta cuadritos vecinos en un solo edificio, sin mezclar los de las esquinas con el resto.
      const corner = cornerOf(x, z);
      const free = (column: number, row: number) => matrix[row]?.[column] && !built[row]![column] && cornerOf(column, row) === corner;
      const limit = corner >= 0 ? CORNER : 1 + Math.floor(noise(x, z) * 3);
      let width = 1;
      while (width < limit && free(x + width, z)) width++;
      let depth = 1;
      while (depth < limit && Array.from({ length: width }, (_, i) => free(x + i, z + depth)).every(Boolean)) depth++;
      for (let row = z; row < z + depth; row++) built[row]!.fill(true, x, x + width);

      const [centerX, centerZ] = [x + width / 2 - middle, z + depth / 2 - middle];
      const seed = noise(x + 3, z + 7);
      // Las esquinas del código son un muro con un rascacielos dentro. Las demás alturas suben hacia el centro.
      const landmark = corner >= 0 && width === 3 && depth === 3;
      const downtown = Math.max(0, 1 - Math.hypot(centerX, centerZ) / (middle * 1.1));
      const height = Math.round(landmark ? tallest : corner >= 0 ? 3 : 2 + seed * 4 + downtown * tallest * (0.35 + noise(z, x) * 0.9));
      const paint = PAINTS[corner >= 0 ? corner : Math.floor(noise(x * 3, z + 1) * PAINTS.length)]!;
      const add = (y: number, width: number, height: number, depth: number, windows: boolean) =>
        boxes.push({ x: centerX, y, z: centerZ, width, height, depth, wall: windows ? paint.wall : paint.roof, roof: paint.roof, windows });

      add(0, width, height, depth, true);
      if (landmark || (height > 7 && width * depth > 1)) add(height, Math.max(0.6, width - 0.8), 1.6, Math.max(0.6, depth - 0.8), true);
      if (landmark || (height > 9 && seed > 0.5)) add(height, 0.18, 4.5, 0.18, false);
    }
  }

  return { boxes, extras: decorate(matrix, boxes), half: side / 2, bottom: -GROUND.height, top: Math.max(...boxes.map(({ y, height }) => y + height)) };
}
