export const sets = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%&*()-_=+[]{};:,.?',
} as const;

export type SetKey = keyof typeof sets;
export const setKeys = Object.keys(sets) as SetKey[];

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;

/** Se confunden al leerlos o dictarlos. */
const LOOKALIKES = /[Il1O0o]/g;

export interface Options {
  length: number;
  keys: SetKey[];
  avoidLookalikes: boolean;
  /** Cuántos debe llevar como mínimo, si ese tipo está elegido. */
  minNumbers: number;
  minSymbols: number;
}

export const DEFAULTS: Options = { length: 16, keys: setKeys, avoidLookalikes: false, minNumbers: 1, minSymbols: 1 };

/** Los mínimos no pueden pedir más caracteres de los que caben. De cada tipo elegido va al menos uno. */
export function fitMinimums(options: Options): Options {
  const has = (key: SetKey) => options.keys.includes(key);
  const letters = Number(has('upper')) + Number(has('lower'));
  const room = options.length - letters;
  const minSymbols = Math.max(1, Math.min(options.minSymbols, room - Number(has('numbers'))));
  const minNumbers = Math.max(1, Math.min(options.minNumbers, room - (has('symbols') ? minSymbols : 0)));
  return { ...options, minNumbers, minSymbols };
}

/** Lo guardado puede estar incompleto o ser de otra versión: cada dato se revisa por separado. */
export function restoreOptions(saved: Partial<Options>): Options {
  const count = (value: unknown, min: number, fallback: number) =>
    Number.isInteger(value) ? Math.min(Math.max(value as number, min), MAX_LENGTH) : fallback;
  return fitMinimums({
    length: count(saved.length, MIN_LENGTH, DEFAULTS.length),
    keys: Array.isArray(saved.keys) ? setKeys.filter((key) => saved.keys!.includes(key)) : DEFAULTS.keys,
    avoidLookalikes: saved.avoidLookalikes === true,
    minNumbers: count(saved.minNumbers, 1, 1),
    minSymbols: count(saved.minSymbols, 1, 1),
  });
}

/** Los caracteres de cada tipo elegido y cuántos van seguro. */
const groups = ({ keys, avoidLookalikes, minNumbers, minSymbols }: Options) =>
  keys.map((key) => ({
    characters: avoidLookalikes ? sets[key].replace(LOOKALIKES, '') : sets[key],
    minimum: key === 'numbers' ? minNumbers : key === 'symbols' ? minSymbols : 1,
  }));

/**
 * Entero al azar entre 0 y max - 1. Math.random es predecible, así que se usa el
 * generador criptográfico del navegador. El resto de una división favorece a los
 * primeros números cuando 2^32 no es múltiplo de max: los valores que sobran al
 * final se descartan y se pide otro.
 */
export function randomInt(max: number): number {
  const limit = 2 ** 32 - (2 ** 32 % max);
  const buffer = new Uint32Array(1);
  do crypto.getRandomValues(buffer);
  while (buffer[0]! >= limit);
  return buffer[0]! % max;
}

const pick = (characters: string, count: number) =>
  Array.from({ length: count }, () => characters[randomInt(characters.length)]!);

/** Fisher-Yates: cada orden posible sale con la misma probabilidad. */
export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/**
 * Primero salen los mínimos de cada tipo, después el resto entre todos, y al
 * final se barajan: sin barajar, se sabría qué tipo va en cada posición.
 */
export function generatePassword(options: Options): string {
  const chosen = groups(options);
  if (!chosen.length) return '';
  const result = chosen.flatMap(({ characters, minimum }) => pick(characters, minimum));
  result.push(...pick(chosen.map(({ characters }) => characters).join(''), options.length - result.length));
  return shuffle(result).join('');
}

export type Strength = 'weak' | 'fair' | 'strong';

/** De cuántas maneras se pueden elegir `count` posiciones entre `total`. */
function choose(total: number, count: number): number {
  let result = 1;
  for (let i = 1; i <= count; i++) result = (result * (total - count + i)) / i;
  return result;
}

/**
 * Cuántas contraseñas distintas pueden salir con estas opciones. Se suma un tipo
 * de carácter a la vez: `ways[n]` guarda cuántas hay de largo n con los tipos ya
 * vistos. Para sumar otro con `count` caracteres suyos, se eligen sus posiciones
 * y qué carácter va en cada una. Los mínimos descartan los casos que no cumplen.
 */
export function combinations(options: Options): number {
  let ways = Array.from({ length: options.length + 1 }, (_, length) => Number(length === 0));
  for (const { characters, minimum } of groups(options)) {
    ways = ways.map((_, length) => {
      let total = 0;
      for (let count = minimum; count <= length; count++) {
        total += choose(length, count) * characters.length ** count * ways[length - count]!;
      }
      return total;
    });
  }
  return ways[options.length]!;
}

/** Bits: cuántas veces hay que duplicar un solo intento para llegar a todas las combinaciones. */
export const entropy = (total: number) => Math.log2(Math.max(1, total));

export function strength(total: number): Strength {
  const bits = entropy(total);
  return bits < 70 ? 'weak' : bits < 80 ? 'fair' : 'strong';
}

/**
 * Un billón: unas cinco tarjetas RTX 5090 (220 mil millones cada una con hashcat)
 * contra claves robadas y guardadas con MD5, que es rápido de probar. Es un caso
 * malo a propósito: con bcrypt o Argon2 el ataque es muchísimo más lento.
 */
export const GUESSES_PER_SECOND = 1e12;

/** Segundos, en promedio: quien prueba todas acierta a mitad de camino. */
export const crackSeconds = (total: number) => total / 2 / GUESSES_PER_SECOND;
