import { Palette } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const colors: Tool = {
  id: 'colors',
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
  pt: {
    path: '/pt/conversor-de-cores/',
    name: 'Conversor de cores',
    summary: 'Escolha uma cor e obtenha o código em HEX, RGB e HSL.',
    keywords: 'cor seletor codigo hexadecimal css converter picker',
  },
  fr: {
    path: '/fr/convertisseur-couleurs/',
    name: 'Convertisseur de couleurs',
    summary: 'Choisissez une couleur et obtenez son code en HEX, RGB et HSL.',
    keywords: 'couleur selecteur code hexadecimal css convertir picker',
  },
  de: {
    path: '/de/farben-umrechnen/',
    name: 'Farben umrechnen',
    summary: 'Wähle eine Farbe und erhalte ihren Code in HEX, RGB und HSL.',
    keywords: 'farbe farbwaehler code hexadezimal css umwandeln konverter picker',
  },
  it: {
    path: '/it/convertire-colori/',
    name: 'Convertire colori',
    summary: 'Scegli un colore e ottieni il suo codice in HEX, RGB e HSL.',
    keywords: 'colore selettore codice esadecimale css convertitore picker',
  },
};
