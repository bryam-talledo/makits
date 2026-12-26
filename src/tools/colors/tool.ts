import { Palette } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const colors: Tool = {
  id: 'colors',
  category: 'utilities',
  icon: Palette,
  es: {
    path: '/es/convertir-colores/',
    name: 'Convertir colores',
    title: 'Convertir HEX a RGB y HSL, y medir el contraste',
    summary: 'Obtén el código de un color en HEX, RGB y HSL, y comprueba su contraste.',
    keywords: 'color selector codigo hexadecimal css conversor picker contraste accesibilidad wcag legible',
  },
  en: {
    path: '/color-converter/',
    name: 'Color converter',
    title: 'Convert HEX to RGB and HSL, and check contrast',
    summary: 'Get a color’s code in HEX, RGB and HSL, and check its contrast.',
    keywords: 'colour picker hexadecimal css convert code contrast accessibility wcag readable',
  },
  pt: {
    path: '/pt/conversor-de-cores/',
    name: 'Conversor de cores',
    title: 'Converter HEX em RGB e HSL, e medir o contraste',
    summary: 'Obtenha o código de uma cor em HEX, RGB e HSL, e confira o contraste.',
    keywords: 'cor seletor codigo hexadecimal css converter picker contraste acessibilidade wcag legivel',
  },
  fr: {
    path: '/fr/convertisseur-couleurs/',
    name: 'Convertisseur de couleurs',
    title: 'Convertir HEX en RGB et HSL, et mesurer le contraste',
    summary: 'Obtenez le code d’une couleur en HEX, RGB et HSL, et vérifiez son contraste.',
    keywords: 'couleur selecteur code hexadecimal css convertir picker contraste accessibilite wcag lisible',
  },
  de: {
    path: '/de/farben-umrechnen/',
    name: 'Farben umrechnen',
    title: 'HEX in RGB und HSL umrechnen und Kontrast prüfen',
    summary: 'Erhalte den Code einer Farbe in HEX, RGB und HSL und prüfe ihren Kontrast.',
    keywords: 'farbe farbwaehler code hexadezimal css umwandeln konverter picker kontrast barrierefreiheit wcag lesbar',
  },
  it: {
    path: '/it/convertire-colori/',
    name: 'Convertire colori',
    title: 'Convertire HEX in RGB e HSL e misurare il contrasto',
    summary: 'Ottieni il codice di un colore in HEX, RGB e HSL e controlla il suo contrasto.',
    keywords: 'colore selettore codice esadecimale css convertitore picker contrasto accessibilita wcag leggibile',
  },
};
