/** Con menos no hay nada que sortear. */
export const MIN_FINGERS = 2;
/** Segundos sin que entre ni salga nadie antes de elegir. */
export const COUNTDOWN = 3;
export const COLORS = 6;

export type Mode = 'winner' | 'teams';

/** El primer color que no tiene nadie. Con más dedos que colores, se repiten. */
export function freeColor(used: readonly number[]): number {
  const free = Array.from({ length: COLORS }, (_, color) => color).find((color) => !used.includes(color));
  return free ?? used.length % COLORS;
}

/**
 * El grupo de cada dedo. Con un ganador, 0 es el elegido y 1 los demás. Con equipos, 0 y 1 se
 * reparten lo más parejo posible. `random(n)` da un entero de 0 a n - 1.
 */
export function draw(count: number, mode: Mode, random: (max: number) => number): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let i = count - 1; i > 0; i--) {
    const j = random(i + 1);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const groups = new Array<number>(count).fill(1);
  // Si sobra uno, el azar decide a qué equipo va.
  const first = mode === 'winner' ? 1 : Math.floor(count / 2) + (count % 2 ? random(2) : 0);
  order.slice(0, first).forEach((index) => (groups[index] = 0));
  return groups;
}

export const SHAPES = ['circle', 'triangle', 'square', 'star'] as const;
export type Shape = (typeof SHAPES)[number];

/** La punta `index` de `points` puntas repartidas alrededor del centro (50, 50), empezando arriba. */
const corner = (index: number, points: number, radius: number): [number, number] => {
  const angle = (index / points) * 2 * Math.PI;
  return [50 + Math.sin(angle) * radius, 50 - Math.cos(angle) * radius];
};

function polygon(points: [number, number][]) {
  const length = points.reduce((total, [x, y], index) => {
    const [toX, toY] = points[(index + 1) % points.length]!;
    return total + Math.hypot(toX - x, toY - y);
  }, 0);
  return { path: `M${points.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L')}Z`, length };
}

/**
 * El contorno de cada forma, en una caja de 100, y su largo, que dice cuánto falta por llenar. Todas
 * empiezan arriba y dejan hueco para un dedo: por eso el triángulo y la estrella se salen un poco.
 */
export const OUTLINES: Record<Shape, { path: string; length: number }> = {
  circle: { path: 'M50 8A42 42 0 1 1 50 92A42 42 0 1 1 50 8Z', length: 2 * Math.PI * 42 },
  triangle: polygon([0, 1, 2].map((index) => corner(index, 3, 64))),
  // Empieza a la mitad del lado de arriba.
  square: polygon([[50, 12], [88, 12], [88, 88], [12, 88], [12, 12]]),
  star: polygon(Array.from({ length: 10 }, (_, index) => corner(index, 10, index % 2 ? 36 : 64))),
};
