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

/** Con más opciones, los topes se amontonan: tampoco se escriben los nombres. */
export const hasPegs = (count: number) => count > 1 && count <= 40;

/** Dónde va cada tope: en el borde, entre una porción y la siguiente. */
export const pegs = (count: number) =>
  hasPegs(count) ? Array.from({ length: count }, (_, index) => point((index - 0.5) * (360 / count)).split(' ').map(Number) as [number, number]) : [];

export const SPIN = 4000;
/** Lo que dura el giro que se graba: al parar, la flecha todavía se mece un momento. */
export const SPIN_AND_SETTLE = SPIN + 500;
const FRAME = 1000 / 60;
/** Grados que retrocede para tomar impulso. */
const WIND_UP = 22;

const inOut = (time: number) => (time < 0.5 ? 2 * time * time : 1 - (-2 * time + 2) ** 2 / 2);

/**
 * El ángulo de la ruleta en cada momento del giro, con `time` de 0 a 1: toma impulso hacia atrás, sale,
 * frena, se pasa un poco y vuelve. Nunca se pasa tanto como para señalar a la vecina.
 */
export function turnAt(time: number, from: number, to: number, count: number): number {
  const over = Math.min(8, (360 / count) * 0.14);
  if (time < 0.1) return from - WIND_UP * inOut(time / 0.1);
  if (time < 0.87) return from - WIND_UP + (to + over - from + WIND_UP) * (1 - (1 - (time - 0.1) / 0.77) ** 3.5);
  return to + over * (1 - inOut(Math.min(1, (time - 0.87) / 0.13)));
}

/**
 * El giro entero, cuadro a cuadro: la ruleta y la flecha, que se dobla con cada tope que pasa y vuelve como
 * un muelle. Se calcula antes de empezar para que el navegador lo mueva sin saltos.
 */
export function spinFrames(from: number, to: number, count: number): { wheel: number; pointer: number }[] {
  const step = 360 / count;
  const total = Math.round(SPIN_AND_SETTLE / FRAME);
  const passed = (angle: number) => Math.floor((angle + step / 2) / step);
  let last = passed(from);
  let flap = 0;
  let speed = 0;
  return Array.from({ length: total + 1 }, (_, frame) => {
    const wheel = turnAt(Math.min(1, (frame * FRAME) / SPIN), from, to, count);
    const now = passed(wheel);
    if (now !== last && hasPegs(count)) speed = now > last ? -520 : 260;
    last = now;
    // En tramos cortos: con pasos de un cuadro entero, el muelle se descontrola.
    for (let part = 0; part < 4; part++) {
      const time = FRAME / 4000;
      speed += (-flap * 520 - speed * 22) * time;
      flap = Math.max(-32, Math.min(32, flap + speed * time));
    }
    return { wheel, pointer: frame === total ? 0 : flap };
  });
}

/**
 * El vuelo de un papelito, en píxeles desde la esquina de abajo que lo dispara: sube hacia el centro, el aire
 * lo frena y cae meciéndose. `random` da números de 0 a 1. `toward` es 1 desde la izquierda y -1 desde la
 * derecha. Las distancias dependen de la pantalla, para llenar igual un celular que una computadora.
 */
export function flight(random: () => number, width: number, height: number, toward: 1 | -1): { x: number; y: number; turn: number; face: number }[] {
  const steps = 30;
  const across = random() * width * 0.85;
  const rise = height * (0.45 + random() * 0.5);
  const fall = height * (0.55 + random() * 0.3);
  const spin = (random() - 0.5) * 1080;
  const phase = random() * Math.PI * 2;
  /** En qué momento del vuelo llega a lo más alto. */
  const top = 0.3;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const time = step / steps;
    const down = Math.max(0, (time - top) / (1 - top));
    return {
      x: toward * (across * (1 - (1 - time) ** 3) + Math.sin(time * 14 + phase) * 16 * down),
      y: time < top ? -rise * (1 - (1 - time / top) ** 2) : -rise + fall * down ** 1.6,
      turn: spin * time,
      face: Math.cos(time * 22 + phase),
    };
  });
}
