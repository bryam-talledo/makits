import { FileDiff } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const compareTexts: Tool = {
  id: 'compare-texts',
  category: 'text',
  icon: FileDiff,
  es: {
    path: '/comparar-textos/',
    name: 'Comparar textos',
    summary: 'Pon dos textos o archivos lado a lado y mira qué cambió.',
    keywords: 'diferencia diferencias diff git cambios versiones codigo',
  },
  en: {
    path: '/en/compare-texts/',
    name: 'Compare texts',
    summary: 'Put two texts or files side by side and see what changed.',
    keywords: 'difference differences diff git changes versions code',
  },
  pt: {
    path: '/pt/comparar-textos/',
    name: 'Comparar textos',
    summary: 'Coloque dois textos ou arquivos lado a lado e veja o que mudou.',
    keywords: 'diferenca diferencas diff git mudancas versoes codigo',
  },
  fr: {
    path: '/fr/comparer-textes/',
    name: 'Comparer des textes',
    summary: 'Mettez deux textes ou fichiers côte à côte et voyez ce qui a changé.',
    keywords: 'difference differences diff git changements versions code',
  },
  de: {
    path: '/de/texte-vergleichen/',
    name: 'Texte vergleichen',
    summary: 'Stelle zwei Texte oder Dateien nebeneinander und sieh, was sich geändert hat.',
    keywords: 'unterschied unterschiede diff git aenderungen versionen code',
  },
  it: {
    path: '/it/confrontare-testi/',
    name: 'Confrontare testi',
    summary: 'Metti due testi o file fianco a fianco e guarda cosa è cambiato.',
    keywords: 'differenza differenze diff git modifiche versioni codice',
  },
};
