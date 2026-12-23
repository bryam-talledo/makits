import type { Locale } from '../../shared/i18n';
import { withoutAccents } from '../../shared/plain-text';

/** Para escribir: cambian las letras y respetan los signos y los espacios. */
export const proseFormats = ['none', 'upper', 'lower', 'sentence', 'title'] as const;
/** Para programar: cada línea pasa a ser un solo nombre. */
export const codeFormats = ['snake', 'camel', 'pascal', 'kebab', 'constant', 'dot'] as const;
export const spaceModes = ['keep', 'extra', 'all'] as const;

type ProseFormat = (typeof proseFormats)[number];
type CodeFormat = (typeof codeFormats)[number];
export type TextFormat = ProseFormat | CodeFormat;
export type SpaceMode = (typeof spaceModes)[number];

export const isCodeFormat = (format: TextFormat): format is CodeFormat => (codeFormats as readonly string[]).includes(format);

/** Letras que no son «otra letra con tilde» y normalize() deja como están. */
const LETTERS: Record<string, string> = { ß: 'ss', æ: 'ae', Æ: 'AE', œ: 'oe', Œ: 'OE', ø: 'o', Ø: 'O', ł: 'l', Ł: 'L' };

/** Separa las palabras de un nombre o una frase: «XMLHttpRequest» son tres y «don’t» es una. */
export function splitWords(text: string): string[] {
  return (
    withoutAccents(text)
      .replace(/[ßæÆœŒøØłŁ]/g, (letter) => LETTERS[letter]!)
      .replace(/(\p{L})['’](t|s|re|ll|ve|d|m)(?!\p{L})/giu, '$1$2')
      .replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2')
      .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? []
  );
}

const capitalize = (word: string) => word.charAt(0).toUpperCase() + word.slice(1);

const joinWords: Record<CodeFormat, (words: string[]) => string> = {
  snake: (words) => words.join('_'),
  camel: (words) => words.map((word, index) => (index ? capitalize(word) : word)).join(''),
  pascal: (words) => words.map(capitalize).join(''),
  kebab: (words) => words.join('-'),
  constant: (words) => words.join('_').toUpperCase(),
  dot: (words) => words.join('.'),
};

const changeCase: Record<ProseFormat, (text: string, locale: Locale) => string> = {
  none: (text) => text,
  upper: (text, locale) => text.toLocaleUpperCase(locale),
  lower: (text, locale) => text.toLocaleLowerCase(locale),
  // Mayúscula al empezar cada línea y después de un punto, aunque antes haya «¿», «(» o comillas.
  sentence: (text, locale) =>
    text
      .toLocaleLowerCase(locale)
      .replace(/(?:^|[.!?…]["'»”’)\]]*\s)[^\p{L}\p{N}]*\p{L}/gmu, (start) => start.toLocaleUpperCase(locale)),
  title: (text, locale) =>
    text.toLocaleLowerCase(locale).replace(/(?<![\p{L}\p{M}\p{N}'’])\p{L}/gu, (letter) => letter.toLocaleUpperCase(locale)),
};

const cleanSpaces: Record<SpaceMode, (text: string) => string> = {
  keep: (text) => text,
  // Deja un espacio entre palabras y, como mucho, una línea vacía entre párrafos.
  extra: (text) =>
    text
      .replace(/[^\S\n]+/g, ' ')
      .replace(/^ | $/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/^\n+|\n+$/g, ''),
  // Los saltos de línea se quedan: sin ellos, una lista acabaría siendo una sola palabra.
  all: (text) => text.replace(/[^\S\n]+/g, ''),
};

export function transform(text: string, format: TextFormat, spaces: SpaceMode, locale: Locale): string {
  const lines = text.replace(/\r\n?/g, '\n');
  if (isCodeFormat(format)) return lines.split('\n').map((line) => joinWords[format](splitWords(line))).join('\n');
  // Los espacios van al final: sin ellos ya no se sabría dónde empieza cada palabra.
  return cleanSpaces[spaces](changeCase[format](lines, locale));
}
