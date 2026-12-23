import { Scissors } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const splitPdf: Tool = {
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
};
