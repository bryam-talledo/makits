export const MAX_OPTIONS = 100;

/** Una opción por línea, sin las vacías. Una repetida cuenta dos veces: así se le da más peso. */
export const readOptions = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);

/** El lugar en la lista de las que quedan. Si «Ana» está dos veces y salió una, queda la otra. */
export function remaining(options: readonly string[], drawn: readonly string[]): number[] {
  const pending = [...drawn];
  return options.flatMap((option, index) => {
    const found = pending.indexOf(option);
    if (found < 0) return [index];
    pending.splice(found, 1);
    return [];
  });
}

/** Las que quedan. */
export const without = (options: readonly string[], drawn: readonly string[]): string[] => remaining(options, drawn).map((index) => options[index]!);

const COLORS = 6;

/** El color de cada opción, de 0 a 5. La última toca a la primera, así que no pueden ser iguales. */
export const colorOf = (index: number, count: number) =>
  index > 0 && index === count - 1 && index % COLORS === 0 ? 2 : index % COLORS;

/**
 * El color de cada una de las que quedan: cada opción conserva el suyo aunque se quiten otras, y solo
 * cambia si le tocara al lado de una igual. `places` es su lugar entre las `total` escritas.
 */
export function colorsFor(places: readonly number[], total: number): number[] {
  const colors = places.map((place) => colorOf(place, total));
  colors.forEach((color, index) => {
    const before = colors[index - 1];
    const after = index === colors.length - 1 && index > 0 ? colors[0] : colors[index + 1];
    if (color === before || (index === colors.length - 1 && color === after)) {
      colors[index] = Array.from({ length: COLORS }, (_, other) => other).find((other) => other !== before && other !== after)!;
    }
  });
  return colors;
}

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
const point = (degrees: number, radius = RADIUS) => {
  const angle = (degrees * Math.PI) / 180;
  return `${(Math.sin(angle) * radius).toFixed(2)} ${(-Math.cos(angle) * radius).toFixed(2)}`;
};

/** Un sector del círculo, con el centro en 0 0: empieza en `from` grados y abarca `sweep`. */
export function sector(from: number, sweep: number, radius = RADIUS): string {
  // Un arco que termina donde empieza no se dibuja: el círculo entero va en dos mitades.
  if (sweep >= 359.99) return `M${point(0, radius)}A${radius} ${radius} 0 0 1 ${point(180, radius)}A${radius} ${radius} 0 0 1 ${point(0, radius)}Z`;
  return `M0 0L${point(from, radius)}A${radius} ${radius} 0 ${sweep > 180 ? 1 : 0} 1 ${point(from + sweep, radius)}Z`;
}

/** El dibujo de una porción, con el centro de la ruleta en 0 0. */
export const slice = (index: number, count: number) => sector((index - 0.5) * (360 / count), 360 / count);

const PLEATS = 8;

/**
 * La porción plegada como un acordeón: tiras con el borde en zigzag, apretadas hacia su centro según
 * `fold` (de 0 a 1) y recogidas hacia el centro de la ruleta según baja `reach`.
 */
export function pleats(from: number, sweep: number, fold: number, reach: number): string[] {
  const width = sweep * (1 - 0.82 * fold);
  const start = from + (sweep - width) / 2;
  const step = width / PLEATS;
  const dent = 14 * Math.min(1, fold * 2.5);
  return Array.from({ length: PLEATS }, (_, index) => {
    const near = (RADIUS - (index % 2 ? dent : 0)) * reach;
    const far = (RADIUS - (index % 2 ? 0 : dent)) * reach;
    return `M0 0L${point(start + index * step, near)}L${point(start + (index + 1) * step, far)}Z`;
  });
}

/** Cuánto dura quitar la ganadora: plegarla y después cerrar el círculo. */
export const removalTime = (count: number) => (hasPegs(count) ? 1400 : 500);

const smooth = (time: number) => time * time * (3 - 2 * time);
const part = (time: number, from: number, to: number) => Math.max(0, Math.min(1, (time - from) / (to - from)));

/**
 * La ruleta mientras se quita la opción `gone`, con `time` de 0 a 1. Primero se pliega sin que las demás
 * se muevan y después ellas cierran el hueco. Con demasiadas porciones el pliegue no se vería: solo se cierra.
 */
export function removalAt(time: number, gone: number, count: number) {
  const folds = hasPegs(count);
  const close = smooth(folds ? part(time, 0.65, 1) : time);
  const step = 360 / count;
  const sweeps = Array.from({ length: count }, (_, index) =>
    index === gone ? step * (1 - close) : step + (360 / (count - 1) - step) * close);
  // El centro del hueco no se mueve.
  let from = gone * step - sweeps.slice(0, gone).reduce((total, sweep) => total + sweep, 0) - sweeps[gone]! / 2;
  const sectors = sweeps.map((sweep) => {
    const sector = { from, sweep };
    from += sweep;
    return sector;
  });
  return { sectors, fold: folds ? smooth(part(time, 0, 0.45)) : 0, reach: folds ? 1 - part(time, 0.45, 0.6) ** 2 : 0 };
}

/** Cuánto queda girada la ruleta sin la opción `gone`, para que nada salte al terminar de cerrarse. */
export const angleWithout = (angle: number, gone: number, count: number) =>
  (angle + gone * (360 / count) - (gone - 0.5) * (360 / (count - 1))) % 360;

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
