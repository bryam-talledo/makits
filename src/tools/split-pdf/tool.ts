import { Scissors } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const splitPdf: Tool = {
  id: 'split-pdf',
  category: 'pdf',
  icon: Scissors,
  es: {
    path: '/separar-pdf/',
    name: 'Separar PDF',
    summary: 'Saca las páginas que necesitas, en uno o varios PDF.',
    keywords: 'dividir extraer cortar partir paginas split',
  },
  en: {
    path: '/en/split-pdf/',
    name: 'Split PDF',
    summary: 'Take out the pages you need, as one or several PDFs.',
    keywords: 'separate extract cut divide pages',
  },
  pt: {
    path: '/pt/dividir-pdf/',
    name: 'Dividir PDF',
    summary: 'Tire as páginas de que precisa, em um ou vários PDFs.',
    keywords: 'separar extrair cortar paginas split',
  },
  fr: {
    path: '/fr/diviser-pdf/',
    name: 'Diviser un PDF',
    summary: 'Extrayez les pages dont vous avez besoin, en un ou plusieurs PDF.',
    keywords: 'separer extraire couper decouper pages split',
  },
  de: {
    path: '/de/pdf-teilen/',
    name: 'PDF teilen',
    summary: 'Hol dir die Seiten, die du brauchst, als ein oder mehrere PDFs.',
    keywords: 'trennen extrahieren schneiden aufteilen seiten split',
  },
  it: {
    path: '/it/dividere-pdf/',
    name: 'Dividere PDF',
    summary: 'Estrai le pagine che ti servono, in uno o più PDF.',
    keywords: 'separare estrarre tagliare pagine split',
  },
};
