import { ArrowUpDown } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const organizePdf: Tool = {
  category: 'pdf',
  icon: ArrowUpDown,
  es: {
    path: '/ordenar-pdf/',
    name: 'Ordenar PDF',
    summary: 'Cambia de lugar las páginas de un PDF o quita las que sobran.',
    keywords: 'organizar reordenar mover eliminar borrar paginas posicion',
  },
  en: {
    path: '/en/organize-pdf/',
    name: 'Organize PDF',
    summary: 'Move the pages of a PDF around, or remove the ones you do not need.',
    keywords: 'reorder sort arrange delete move pages order position',
  },
};
