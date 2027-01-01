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
