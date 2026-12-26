import { Shrink } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const compressPdf: Tool = {
  id: 'compress-pdf',
  category: 'pdf',
  icon: Shrink,
  es: {
    path: '/es/comprimir-pdf/',
    name: 'Comprimir PDF',
    title: 'Comprimir PDF escaneado sin subirlo',
    summary: 'Haz que un PDF con fotos o escaneado pese menos, sin tocar el texto.',
    keywords: 'reducir peso tamano achicar optimizar mb kb correo liviano',
  },
  en: {
    path: '/compress-pdf/',
    name: 'Compress PDF',
    title: 'Compress a scanned PDF without uploading it',
    summary: 'Make a scanned PDF or one with photos lighter, without touching the text.',
    keywords: 'reduce size shrink smaller optimize mb kb email light',
  },
  pt: {
    path: '/pt/comprimir-pdf/',
    name: 'Comprimir PDF',
    title: 'Comprimir PDF digitalizado sem enviá-lo',
    summary: 'Deixe mais leve um PDF digitalizado ou com fotos, sem mexer no texto.',
    keywords: 'reduzir peso tamanho diminuir otimizar mb kb email leve',
  },
  fr: {
    path: '/fr/compresser-pdf/',
    name: 'Compresser un PDF',
    title: 'Compresser un PDF scanné sans l’envoyer',
    summary: 'Allégez un PDF scanné ou avec des photos, sans toucher au texte.',
    keywords: 'reduire poids taille optimiser mo ko email leger',
  },
  de: {
    path: '/de/pdf-komprimieren/',
    name: 'PDF komprimieren',
    title: 'Gescanntes PDF komprimieren, ohne es hochzuladen',
    summary: 'Mach ein gescanntes PDF oder eines mit Fotos kleiner, ohne den Text zu ändern.',
    keywords: 'verkleinern groesse reduzieren optimieren mb kb email',
  },
  it: {
    path: '/it/comprimere-pdf/',
    name: 'Comprimere PDF',
    title: 'Comprimere PDF scansionato senza caricarlo',
    summary: 'Rendi più leggero un PDF scansionato o con foto, senza toccare il testo.',
    keywords: 'ridurre peso dimensione ottimizzare mb kb email leggero',
  },
};
