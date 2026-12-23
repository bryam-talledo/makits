export interface TextStats {
  words: number;
  characters: number;
  charactersNoSpaces: number;
  sentences: number;
  paragraphs: number;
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
function countWords(text: string): number {
  let count = 0;
  let previousWasWord = false;
  let joinNext = false;
  for (const { segment, isWordLike } of wordSegmenter.segment(text)) {
    if (isWordLike) {
      if (!joinNext) count++;
      previousWasWord = true;
      joinNext = false;
    } else {
      joinNext = previousWasWord && JOINER.test(segment);
      previousWasWord = false;
    }
  }
  return count;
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

  return { words: countWords(text), characters, charactersNoSpaces, sentences, paragraphs };
}
