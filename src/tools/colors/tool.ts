import { Palette } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const colors: Tool = {
  category: 'utilities',
  icon: Palette,
  es: {
    path: '/convertir-colores/',
    name: 'Convertir colores',
    summary: 'Elige un color y obtén su código en HEX, RGB y HSL.',
    keywords: 'color selector codigo hexadecimal css conversor picker',
  },
  en: {
    path: '/en/color-converter/',
    name: 'Color converter',
    summary: 'Pick a color and get its code in HEX, RGB and HSL.',
    keywords: 'colour picker hexadecimal css convert code',
  },
};
