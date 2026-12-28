import type { Locale } from '../../shared/i18n';
import { randomInt } from '../../shared/random';
import { oneOf } from '../../shared/storage';
import { restoreOptions, shuffle, DEFAULTS as PASSWORD, type Options } from './processor';

/** Lo que se puede generar. */
export const modes = ['password', 'phrase', 'pin'] as const;
export type Mode = (typeof modes)[number];

export const separators = ['-', '.', ' '] as const;
export type Separator = (typeof separators)[number];

/** Cuántas palabras trae cada lista. */
const LIST_LENGTH = 2048;
export const MIN_WORDS = 4;
export const MAX_WORDS = 8;
export const MIN_PIN = 4;
export const MAX_PIN = 12;

export interface PhraseOptions {
  words: number;
  separator: Separator;
  capitals: boolean;
  /** Una cifra al final de una de las palabras: muchos sitios la exigen. */
  digit: boolean;
  /** Algunas letras, al azar, por un símbolo parecido. */
  swaps: boolean;
}

/** Las opciones de las tres. Las de la contraseña van sueltas porque así se guardaron siempre. */
export interface Choices extends Options, PhraseOptions {
  mode: Mode;
  pinLength: number;
}

export const DEFAULTS: Choices = { ...PASSWORD, mode: 'password', words: 7, separator: '-', capitals: true, digit: true, swaps: false, pinLength: 6 };

export function restoreChoices(saved: Partial<Choices>): Choices {
  const between = (value: unknown, min: number, max: number, fallback: number) =>
    Number.isInteger(value) ? Math.min(Math.max(value as number, min), max) : fallback;
  return {
    ...restoreOptions(saved),
    mode: oneOf(modes, saved.mode, DEFAULTS.mode),
    words: between(saved.words, MIN_WORDS, MAX_WORDS, DEFAULTS.words),
    separator: oneOf(separators, saved.separator, DEFAULTS.separator),
    capitals: saved.capitals !== false,
    digit: saved.digit !== false,
    swaps: saved.swaps === true,
    pinLength: between(saved.pinLength, MIN_PIN, MAX_PIN, DEFAULTS.pinLength),
  };
}

const lists = import.meta.glob<string>('./words/*.ts', { import: 'default' });

/** Las palabras de un idioma. Cada uno descarga solo las suyas. */
export const loadWords = async (locale: Locale) => (await lists[`./words/${locale}.ts`]!()).trim().split(/\s+/);

/** Cada letra tiene siempre el mismo parecido, que sale en cualquier teclado: así la frase se puede releer. */
const LOOKALIKES: Record<string, string> = { a: '@', b: '8', e: '3', g: '9', i: '!', l: '1', o: '0', s: '$', t: '7', z: '2' };

/**
 * Cambia unas pocas letras al azar, tantas como palabras hay. Así unas palabras
 * llevan varias y otras ninguna. La primera letra de cada una se queda, para
 * reconocerla. Una de las cambiadas da un símbolo, no una cifra: muchos sitios lo exigen.
 */
function swapLetters(words: string[]): string[] {
  const places = shuffle(
    words.flatMap((word, index) => [...word].flatMap((letter, at) => (at && LOOKALIKES[letter] ? [{ index, at, sign: LOOKALIKES[letter] }] : []))),
  );
  const symbol = places.find(({ sign }) => /\D/.test(sign));
  const chosen = [...(symbol ? [symbol] : []), ...places.filter((place) => place !== symbol)].slice(0, words.length);
  return words.map((word, index) =>
    [...word].map((letter, at) => chosen.find((place) => place.index === index && place.at === at)?.sign ?? letter).join(''),
  );
}

/** Si alguna letra, sin contar la primera, tiene un símbolo parecido. */
const hasSymbol = (word: string) => [...word.slice(1)].some((letter) => /\D/.test(LOOKALIKES[letter] ?? '0'));

export function generatePhrase(list: readonly string[], { words, separator, capitals, digit, swaps }: PhraseOptions): string {
  let chosen: string[];
  // Una frase de cada cien, como mucho, no tiene ninguna letra que pase a símbolo: se sortea otra entera.
  // No cambia lo que dice el medidor: son 0.02 bits menos.
  do chosen = Array.from({ length: words }, () => list[randomInt(list.length)]!);
  while (swaps && !chosen.some(hasSymbol));
  const cased = capitals ? chosen.map((word) => word[0]!.toUpperCase() + word.slice(1)) : chosen;
  const written = swaps ? swapLetters(cased) : cased;
  if (digit) written[randomInt(words)] += randomInt(10);
  return written.join(separator);
}

/** Cuántas frases distintas pueden salir. Las mayúsculas, el separador y las letras cambiadas no suman: quien ataca ya prueba con eso. */
export const phraseCombinations = ({ words, digit }: PhraseOptions) => LIST_LENGTH ** words * (digit ? words * 10 : 1);

/** 0000, 1234 o 9876: los primeros que prueba cualquiera. */
export function isObvious(pin: string): boolean {
  const steps = new Set([...pin].slice(1).map((digit, index) => Number(digit) - Number(pin[index])));
  return steps.size === 1 && Math.abs([...steps][0]!) <= 1;
}

export function generatePin(length: number): string {
  let pin = '';
  do pin = Array.from({ length }, () => randomInt(10)).join('');
  while (isObvious(pin));
  return pin;
}

/** Todos, menos los diez de una sola cifra repetida y los que van en escalera, hacia arriba o hacia abajo. */
export const pinCombinations = (length: number) => 10 ** length - 10 - 2 * Math.max(0, 11 - length);
