import { Images } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const imagesToPdf: Tool = {
  id: 'images-to-pdf',
  category: 'pdf',
  icon: Images,
  es: {
    path: '/imagenes-a-pdf/',
    name: 'Imágenes a PDF',
    summary: 'Junta fotos o imágenes en un solo PDF, una por página.',
    keywords: 'convertir foto jpg png documento tarea escanear unir',
  },
  en: {
    path: '/en/images-to-pdf/',
    name: 'Images to PDF',
    summary: 'Put photos or images together in a single PDF, one per page.',
    keywords: 'convert photo picture jpg png document homework scan join',
  },
  pt: {
    path: '/pt/imagens-para-pdf/',
    name: 'Imagens para PDF',
    summary: 'Junte fotos ou imagens em um só PDF, uma por página.',
    keywords: 'converter foto jpg png documento tarefa digitalizar unir',
  },
  fr: {
    path: '/fr/images-en-pdf/',
    name: 'Images en PDF',
    summary: 'Réunissez des photos ou des images en un seul PDF, une par page.',
    keywords: 'convertir photo jpg png document devoir scanner joindre',
  },
  de: {
    path: '/de/bilder-zu-pdf/',
    name: 'Bilder zu PDF',
    summary: 'Füge Fotos oder Bilder zu einem PDF zusammen, eines pro Seite.',
    keywords: 'umwandeln foto jpg png dokument hausaufgabe scannen verbinden',
  },
  it: {
    path: '/it/immagini-in-pdf/',
    name: 'Immagini in PDF',
    summary: 'Riunisci foto o immagini in un solo PDF, una per pagina.',
    keywords: 'convertire foto jpg png documento compito scansionare unire',
  },
};
