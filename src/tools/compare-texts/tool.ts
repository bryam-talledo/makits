import { FileDiff } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const compareTexts: Tool = {
  id: 'compare-texts',
  category: 'text',
  icon: FileDiff,
  es: {
    path: '/comparar-textos/',
    name: 'Comparar textos',
    summary: 'Pon dos textos y mira qué cambió, línea por línea.',
    keywords: 'diferencia diferencias diff git cambios versiones codigo',
  },
  en: {
    path: '/en/compare-texts/',
    name: 'Compare texts',
    summary: 'Paste two texts and see what changed, line by line.',
    keywords: 'difference differences diff git changes versions code',
  },
  pt: {
    path: '/pt/comparar-textos/',
    name: 'Comparar textos',
    summary: 'Coloque dois textos e veja o que mudou, linha por linha.',
    keywords: 'diferenca diferencas diff git mudancas versoes codigo',
  },
  fr: {
    path: '/fr/comparer-textes/',
    name: 'Comparer des textes',
    summary: 'Collez deux textes et voyez ce qui a changé, ligne par ligne.',
    keywords: 'difference differences diff git changements versions code',
  },
  de: {
    path: '/de/texte-vergleichen/',
    name: 'Texte vergleichen',
    summary: 'Füge zwei Texte ein und sieh Zeile für Zeile, was sich geändert hat.',
    keywords: 'unterschied unterschiede diff git aenderungen versionen code',
  },
  it: {
    path: '/it/confrontare-testi/',
    name: 'Confrontare testi',
    summary: 'Incolla due testi e guarda cosa è cambiato, riga per riga.',
    keywords: 'differenza differenze diff git modifiche versioni codice',
  },
};
