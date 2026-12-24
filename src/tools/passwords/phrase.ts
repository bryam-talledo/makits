import type { Locale } from '../../shared/i18n';
import { randomInt, restoreOptions, DEFAULTS as PASSWORD, type Options } from './processor';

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
}

/** Las opciones de las tres. Las de la contraseña van sueltas porque así se guardaron siempre. */
export interface Choices extends Options, PhraseOptions {
  mode: Mode;
  pinLength: number;
}

export const DEFAULTS: Choices = { ...PASSWORD, mode: 'password', words: 7, separator: '-', capitals: true, digit: true, pinLength: 6 };

export function restoreChoices(saved: Partial<Choices>): Choices {
  const between = (value: unknown, min: number, max: number, fallback: number) =>
    Number.isInteger(value) ? Math.min(Math.max(value as number, min), max) : fallback;
  return {
    ...restoreOptions(saved),
    mode: modes.find((item) => item === saved.mode) ?? DEFAULTS.mode,
    words: between(saved.words, MIN_WORDS, MAX_WORDS, DEFAULTS.words),
    separator: separators.find((item) => item === saved.separator) ?? DEFAULTS.separator,
    capitals: saved.capitals !== false,
    digit: saved.digit !== false,
    pinLength: between(saved.pinLength, MIN_PIN, MAX_PIN, DEFAULTS.pinLength),
  };
}

const lists = import.meta.glob<string>('./words/*.ts', { import: 'default' });

/** Las palabras de un idioma. Cada uno descarga solo las suyas. */
export const loadWords = async (locale: Locale) => (await lists[`./words/${locale}.ts`]!()).trim().split(/\s+/);

export function generatePhrase(list: readonly string[], { words, separator, capitals, digit }: PhraseOptions): string {
  const chosen = Array.from({ length: words }, () => list[randomInt(list.length)]!);
  const written = capitals ? chosen.map((word) => word[0]!.toUpperCase() + word.slice(1)) : chosen;
  if (digit) written[randomInt(words)] += randomInt(10);
  return written.join(separator);
}

/** Cuántas frases distintas pueden salir. Las mayúsculas y el separador no suman: quien ataca los conoce. */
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
