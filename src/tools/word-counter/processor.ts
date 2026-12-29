import { commonWordsOf, withoutElision } from './common-words';

export interface RepeatedWord {
  word: string;
  count: number;
}

export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
  repeated: RepeatedWord[];
}

const wordSegmenter = new Intl.Segmenter('es', { granularity: 'word' });
const graphemeSegmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });
const sentenceSegmenter = new Intl.Segmenter('es', { granularity: 'sentence' });

const HAS_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;
const JOINER = /^[-‐‑'’]$/;

/**
 * Intl.Segmenter separa "político-social" en dos palabras. Los procesadores de
 * texto cuentan una, así que unimos los segmentos que solo separa un guion o
 * apóstrofo.
 */
function splitWords(text: string, max = Infinity): { words: string[]; end: number } {
  const words: string[] = [];
  let joiner = '';
  let previousWasWord = false;
  for (const { segment, index, isWordLike } of wordSegmenter.segment(text)) {
    if (isWordLike) {
      if (joiner) words[words.length - 1] += joiner + segment;
      else if (words.length === max) return { words, end: index };
      else words.push(segment);
      joiner = '';
    } else {
      joiner = previousWasWord && JOINER.test(segment) ? segment : '';
    }
    previousWasWord = Boolean(isWordLike);
  }
  return { words, end: text.length };
}

const MAX_REPEATED = 10;

/** Las que más salen, sin las comunes («de», «que») ni los números. «Casa» y «casa» son la misma. */
function findRepeated(words: string[]): RepeatedWord[] {
  const counts = new Map<string, number>();
  /** Cómo se muestra cada una: en minúsculas si alguna vez salió así, para no cambiar los nombres propios. */
  const shown = new Map<string, string>();
  for (const word of words) {
    const written = word.normalize('NFC').replaceAll('’', "'");
    const key = written.toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (!shown.has(key) || written === key) shown.set(key, written);
  }

  const common = commonWordsOf(counts);
  const repeated = new Map<string, RepeatedWord>();
  for (const [key, count] of counts) {
    if (common.has(key)) continue;
    const bare = withoutElision(key);
    if (common.has(bare) || !/\p{L}{2}/u.test(bare)) continue;
    const same = repeated.get(bare);
    if (same) same.count += count;
    else repeated.set(bare, { word: withoutElision(shown.get(key)!), count });
  }
  // Con el mismo número, va antes la que aparece primero en el texto.
  return [...repeated.values()].filter(({ count }) => count > 1).sort((a, b) => b.count - a.count).slice(0, MAX_REPEATED);
}

/** Palabras por minuto de un adulto que lee en silencio: 238 de media en 190 estudios (Brysbaert, 2019). */
const READING_SPEED = 238;

/** Minutos de lectura, redondeados. Cero significa «menos de uno». */
export const readingMinutes = (words: number) => (words < READING_SPEED ? 0 : Math.round(words / READING_SPEED));

export const MAX_LIMIT = 1_000_000;

/** El límite escrito: un entero, null si no hay ninguno, o undefined si no se entiende. */
export function readLimit(text: string): number | null | undefined {
  if (!text.trim()) return null;
  const limit = Number(text);
  return Number.isInteger(limit) && limit >= 1 && limit <= MAX_LIMIT ? limit : undefined;
}

export type LimitUnit = 'characters' | 'words';

/** Dónde cortar el texto para que el primer trozo tenga `limit` caracteres o palabras, contados como en analyzeText. */
export function cutAt(text: string, limit: number, unit: LimitUnit = 'characters'): number {
  // Un carácter o una palabra ocupa como mínimo una posición: un texto corto cabe seguro.
  if (text.length <= limit) return text.length;
  if (unit === 'words') return splitWords(text, limit).end;
  let count = 0;
  for (const { index } of graphemeSegmenter.segment(text)) if (count++ === limit) return index;
  return text.length;
}

export function analyzeText(text: string): TextStats {
  // Un carácter es un grafema: lo que la persona ve como un solo símbolo.
  // "👨‍👩‍👧".length es 8 y "é" puede medir 2, pero ambos se leen como uno.
  let characters = 0;
  let charactersNoSpaces = 0;
  for (const { segment } of graphemeSegmenter.segment(text)) {
    characters++;
    if (segment.trim() !== '') charactersNoSpaces++;
  }

  let sentences = 0;
  for (const { segment } of sentenceSegmenter.segment(text)) {
    if (HAS_LETTER_OR_NUMBER.test(segment)) sentences++;
  }

  const paragraphs = text.split(/\r\n|\r|\n/).filter((line) => line.trim() !== '').length;

  const { words } = splitWords(text);
  return { words: words.length, characters, charactersNoSpaces, sentences, paragraphs, repeated: findRepeated(words) };
}
