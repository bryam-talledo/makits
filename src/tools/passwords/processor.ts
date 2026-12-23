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
}

const alphabets = ({ keys, avoidLookalikes }: Options) =>
  keys.map((key) => (avoidLookalikes ? sets[key].replace(LOOKALIKES, '') : sets[key]));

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

/**
 * Debe llevar al menos un carácter de cada tipo elegido. Si no lo cumple se
 * descarta entera: forzar uno en una posición la haría menos aleatoria.
 */
export function generatePassword(options: Options): string {
  const groups = alphabets(options);
  const alphabet = groups.join('');
  if (!alphabet) return '';
  for (;;) {
    const characters = Array.from({ length: options.length }, () => alphabet[randomInt(alphabet.length)]!);
    if (groups.every((group) => characters.some((character) => group.includes(character)))) return characters.join('');
  }
}

export type Strength = 'weak' | 'fair' | 'strong';

/** Bits: cuántas veces habría que duplicar los intentos para probar todas las combinaciones. */
export const entropy = (options: Options) =>
  options.length * Math.log2(Math.max(1, alphabets(options).join('').length));

export function strength(options: Options): Strength {
  const bits = entropy(options);
  return bits < 60 ? 'weak' : bits < 80 ? 'fair' : 'strong';
}
