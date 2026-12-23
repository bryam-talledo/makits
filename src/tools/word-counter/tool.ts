import { WholeWord } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const wordCounter: Tool = {
  category: 'text',
  icon: WholeWord,
  es: {
    path: '/contar-palabras/',
    name: 'Contar palabras',
    summary: 'Palabras, caracteres, oraciones y párrafos de un texto.',
    keywords: 'contador caracteres letras espacios oraciones frases texto word count',
  },
  en: {
    path: '/en/word-counter/',
    name: 'Word counter',
    summary: 'Words, characters, sentences and paragraphs in a text.',
    keywords: 'count letters spaces characters text length',
  },
};
