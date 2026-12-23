import type { Matrix } from './encoder';

/**
 * El maki por piezas: cajas de lado entero, como en un dibujo de píxeles.
 *
 * El truco: el relleno es el código. Cada cuadrito oscuro es una columna de un
 * ingrediente oscuro y cada claro, arroz. De lado se ve un maki con el relleno
 * sobresaliendo; justo desde arriba no se ven las alturas y queda el código.
 */
export interface Box {
  /** Centro de la base. El eje `y` va hacia arriba y la cara mira a `z` positivo. */
  x: number;
  y: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  /** De 0 a 1. */
  color: [number, number, number];
}

export interface Maki {
  boxes: Box[];
  /** Desde el centro hasta el borde del plato. */
  radius: number;
  height: number;
}

const hex = (value: string) => [1, 3, 5].map((at) => parseInt(value.slice(at, at + 2), 16) / 255) as Box['color'];

const PLATE = hex('#8f6fd6');
const RICE = ['#ffffff', '#fffdf8', '#fbf7ee'].map(hex);
const NORI = hex('#17201a');
const FACE = hex('#111111');
const CHEEKS = hex('#ff9db0');
/** Oscuros a propósito: para un lector tienen que contrastar con el arroz. */
const FILLINGS = ['#2f5a14', '#8f2a12', '#24452a', '#b0450f'].map(hex);

/** Un número de 0 a 1 siempre igual para el mismo sitio: el maki no cambia cada vez que se dibuja. */
export function noise(x: number, z: number): number {
  const value = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return value - Math.floor(value);
}
const pick = <T,>(list: T[], value: number) => list[Math.min(list.length - 1, Math.floor(value * list.length))]!;

export function buildMaki(matrix: Matrix): Maki {
  const size = matrix.length;
  const half = size / 2;
  // El código entero cabe en el círculo, con arroz alrededor de sus esquinas.
  const filling = Math.ceil(half * Math.SQRT2 + 2.5);
  const nori = filling + 1;
  const outside = nori + 2;
  const plate = outside + 2;
  const wall = Math.round(outside * 0.72);
  // Con lado impar, el centro cae en medio de un cuadrito.
  const offset = (size - 1) / 2;
  const boxes: Box[] = [];
  const column = (x: number, z: number, y: number, height: number, color: Box['color']) =>
    boxes.push({ x, y, z, width: 1, height, depth: 1, color });

  for (let z = -plate; z <= plate; z++) {
    for (let x = -plate; x <= plate; x++) {
      const distance = Math.hypot(x, z);
      if (distance > plate + 0.3) continue;
      const seed = noise(x, z);
      if (distance > outside + 0.3) {
        column(x, z, -1, 1, PLATE);
        continue;
      }
      const dark = matrix[z + offset]?.[x + offset];
      if (dark) {
        // Más alto hacia el centro y a trozos: así parece relleno y no una mesa.
        const dome = (1 - (distance / filling) ** 2) * size * 0.1;
        const chunk = noise(Math.floor(x / 3), Math.floor(z / 3));
        column(x, z, 0, wall + Math.round(1 + dome + chunk * 2), pick(FILLINGS, noise(Math.floor(x / 4) + 9, Math.floor(z / 4))));
      } else if (distance > filling + 0.3 && distance <= nori + 0.3) column(x, z, 0, wall + 1, NORI);
      // Por fuera, los granos sobresalen un poco unos más que otros.
      else column(x, z, 0, distance > nori ? wall + (seed > 0.6 ? 1 : 0) : wall - 1, pick(RICE, seed));
    }
  }

  // La cara del Maki de la portada: ojos contentos y sonrisa, pegados a la pared.
  const pixel = Math.max(1, Math.round(outside / 13));
  const front = (x: number) => Math.floor(Math.sqrt((outside + 0.3) ** 2 - x ** 2)) + 0.5;
  const middle = Math.round(wall * 0.48);
  const draw = (cells: readonly (readonly [number, number])[], color: Box['color']) => {
    for (const [column, row] of cells) {
      for (let i = 0; i < pixel; i++) {
        const x = column * pixel + i - (pixel - 1) / 2;
        const at = Math.round(x);
        boxes.push({ x: at, y: middle + row * pixel, z: front(at), width: 1, height: pixel, depth: 0.3, color });
      }
    }
  };
  for (const side of [-1, 1]) {
    draw([[side * 5 - 1, 1], [side * 5, 2], [side * 5 + 1, 1]], FACE);
    draw([[side * 7, -1], [side * 8, -1]], CHEEKS);
  }
  draw([[-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0]], FACE);

  return { boxes, radius: plate + 0.5, height: wall };
}
