import { FileDiff } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const compareTexts: Tool = {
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
};
