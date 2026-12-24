import { Pipette } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const photoColors: Tool = {
  id: 'photo-colors',
  category: 'images',
  icon: Pipette,
  es: {
    path: '/colores-de-una-foto/',
    name: 'Colores de una foto',
    title: 'Extraer los colores de una imagen en HEX y RGB',
    summary: 'Abre una foto o imagen y copia los colores que tiene.',
    keywords: 'extraer obtener sacar cuentagotas imagen logo hex rgb hsl paleta',
  },
  en: {
    path: '/en/photo-colors/',
    name: 'Photo colors',
    title: 'Extract colors from an image in HEX and RGB',
    summary: 'Open a photo or image and copy the colors in it.',
    keywords: 'extract get colour eyedropper picture logo hex rgb hsl palette',
  },
  pt: {
    path: '/pt/cores-de-uma-foto/',
    name: 'Cores de uma foto',
    title: 'Extrair as cores de uma imagem em HEX e RGB',
    summary: 'Abra uma foto ou imagem e copie as cores que ela tem.',
    keywords: 'extrair obter conta-gotas imagem logo hex rgb hsl paleta',
  },
  fr: {
    path: '/fr/couleurs-d-une-photo/',
    name: 'Couleurs d’une photo',
    title: 'Extraire les couleurs d’une image en HEX et RGB',
    summary: 'Ouvrez une photo ou une image et copiez ses couleurs.',
    keywords: 'extraire obtenir pipette image logo hex rgb hsl palette',
  },
  de: {
    path: '/de/farben-aus-foto/',
    name: 'Farben aus einem Foto',
    title: 'Farben aus einem Bild auslesen, in HEX und RGB',
    summary: 'Öffne ein Foto oder Bild und kopiere seine Farben.',
    keywords: 'auslesen extrahieren pipette logo hex rgb hsl palette',
  },
  it: {
    path: '/it/colori-di-una-foto/',
    name: 'Colori di una foto',
    title: 'Estrarre i colori da un’immagine in HEX e RGB',
    summary: 'Apri una foto o un’immagine e copia i suoi colori.',
    keywords: 'estrarre ottenere contagocce logo hex rgb hsl tavolozza',
  },
};
