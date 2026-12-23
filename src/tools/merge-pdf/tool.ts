import { Files } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const mergePdf: Tool = {
  category: 'pdf',
  icon: Files,
  es: {
    path: '/unir-pdf/',
    name: 'Unir PDF',
    summary: 'Junta varios PDF en uno, en el orden que elijas.',
    keywords: 'juntar combinar fusionar documentos archivos merge',
  },
  en: {
    path: '/en/merge-pdf/',
    name: 'Merge PDF',
    summary: 'Join several PDFs into one, in the order you choose.',
    keywords: 'join combine documents files unir',
  },
};
