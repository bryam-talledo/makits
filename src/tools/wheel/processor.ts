export const MAX_OPTIONS = 100;

/** Una opción por línea, sin las vacías. Una repetida cuenta dos veces: así se le da más peso. */
export const readOptions = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);

/** Las que quedan. Si «Ana» está dos veces y salió una, queda la otra. */
export function without(options: readonly string[], drawn: readonly string[]): string[] {
  const pending = [...drawn];
  return options.filter((option) => {
    const index = pending.indexOf(option);
    if (index >= 0) pending.splice(index, 1);
    return index < 0;
  });
}

const COLORS = 6;

/** El color de cada opción, de 0 a 5. La última toca a la primera, así que no pueden ser iguales. */
export const colorOf = (index: number, count: number) =>
  index > 0 && index === count - 1 && index % COLORS === 0 ? 2 : index % COLORS;

/**
 * Cuántos grados girar para que la flecha, que está arriba, señale una opción. La primera está centrada
 * arriba y las demás siguen como las horas de un reloj. `offset`, de -0.5 a 0.5, es en qué parte de su
 * porción cae. Siempre avanza `turns` vueltas o algo más desde donde estaba.
 */
export function landing(from: number, index: number, count: number, offset: number, turns: number): number {
  const target = -(index + offset) * (360 / count);
  const ahead = (((target - from) % 360) + 360) % 360;
  return from + turns * 360 + ahead;
}

const RADIUS = 100;
const point = (degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  return `${(Math.sin(angle) * RADIUS).toFixed(2)} ${(-Math.cos(angle) * RADIUS).toFixed(2)}`;
};

/** El dibujo de una porción, con el centro de la ruleta en 0 0. */
export function slice(index: number, count: number): string {
  // Un arco que termina donde empieza no se dibuja: el círculo entero va en dos mitades.
  if (count === 1) return `M${point(0)}A${RADIUS} ${RADIUS} 0 0 1 ${point(180)}A${RADIUS} ${RADIUS} 0 0 1 ${point(0)}Z`;
  const step = 360 / count;
  return `M0 0L${point((index - 0.5) * step)}A${RADIUS} ${RADIUS} 0 0 1 ${point((index + 0.5) * step)}Z`;
}

const LONGEST = 18;

/** Lo que cabe escrito en una porción y a qué tamaño. Null si son tantas que no se leería. */
export function labelFor(option: string, count: number): { text: string; size: number } | null {
  if (count > 40) return null;
  const letters = [...option];
  const text = letters.length > LONGEST ? `${letters.slice(0, LONGEST - 1).join('').trimEnd()}…` : option;
  // El límite es el ancho de la porción o el largo hasta el centro, lo que apriete más.
  return { text, size: Math.round(Math.min(10, 210 / count, 120 / [...text].length) * 10) / 10 };
}

/**
 * El vuelo de un papelito, en píxeles desde donde estalla: sale disparado hacia arriba y a un lado, y cae.
 * `random` da números de 0 a 1. Las distancias dependen de la pantalla, para llenar igual un celular que una computadora.
 */
export function flight(random: () => number, width: number, height: number): { x: number; y: number; turn: number }[] {
  const steps = 16;
  const side = (random() - 0.5) * width * 1.1;
  const rise = height * (0.25 + random() * 0.4);
  const fall = height * (0.7 + random() * 0.4);
  const spin = (random() - 0.5) * 1440;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const time = step / steps;
    // A los lados, el aire lo frena; hacia abajo, cada vez va más rápido.
    return { x: side * (1 - (1 - time) ** 2), y: -rise * 4 * time * (1 - time) + fall * time ** 2, turn: spin * time };
  });
}
