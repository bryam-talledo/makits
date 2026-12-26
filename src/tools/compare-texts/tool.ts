import { FileDiff } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const compareTexts: Tool = {
  id: 'compare-texts',
  category: 'text',
  icon: FileDiff,
  es: {
    path: '/es/comparar-textos/',
    name: 'Comparar textos',
    title: 'Comparar textos online y ver las diferencias',
    summary: 'Pon dos textos o archivos lado a lado y mira qué cambió.',
    keywords: 'diferencia diferencias diff git cambios versiones codigo',
  },
  en: {
    path: '/compare-texts/',
    name: 'Compare texts',
    title: 'Compare texts online and see the differences',
    summary: 'Put two texts or files side by side and see what changed.',
    keywords: 'difference differences diff git changes versions code',
  },
  pt: {
    path: '/pt/comparar-textos/',
    name: 'Comparar textos',
    title: 'Comparar textos online e ver as diferenças',
    summary: 'Coloque dois textos ou arquivos lado a lado e veja o que mudou.',
    keywords: 'diferenca diferencas diff git mudancas versoes codigo',
  },
  fr: {
    path: '/fr/comparer-textes/',
    name: 'Comparer des textes',
    title: 'Comparer deux textes en ligne et voir les différences',
    summary: 'Mettez deux textes ou fichiers côte à côte et voyez ce qui a changé.',
    keywords: 'difference differences diff git changements versions code',
  },
  de: {
    path: '/de/texte-vergleichen/',
    name: 'Texte vergleichen',
    title: 'Texte online vergleichen und Unterschiede sehen',
    summary: 'Stelle zwei Texte oder Dateien nebeneinander und sieh, was sich geändert hat.',
    keywords: 'unterschied unterschiede diff git aenderungen versionen code',
  },
  it: {
    path: '/it/confrontare-testi/',
    name: 'Confrontare testi',
    title: 'Confrontare testi online e vedere le differenze',
    summary: 'Metti due testi o file fianco a fianco e guarda cosa è cambiato.',
    keywords: 'differenza differenze diff git modifiche versioni codice',
  },
};
