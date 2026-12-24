import { RotateCw } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const rotatePdf: Tool = {
  id: 'rotate-pdf',
  category: 'pdf',
  icon: RotateCw,
  es: {
    path: '/girar-pdf/',
    name: 'Girar PDF',
    title: 'Girar PDF y guardarlo derecho',
    summary: 'Endereza las páginas de un PDF que salieron de lado o al revés.',
    keywords: 'rotar voltear enderezar orientacion horizontal vertical paginas escaneado',
  },
  en: {
    path: '/en/rotate-pdf/',
    name: 'Rotate PDF',
    title: 'Rotate PDF pages and save them',
    summary: 'Straighten the pages of a PDF that came out sideways or upside down.',
    keywords: 'turn flip straighten orientation landscape portrait pages scan',
  },
  pt: {
    path: '/pt/girar-pdf/',
    name: 'Girar PDF',
    title: 'Girar PDF e salvar na posição certa',
    summary: 'Endireite as páginas de um PDF que saíram de lado ou de cabeça para baixo.',
    keywords: 'rotacionar virar endireitar orientacao horizontal vertical paginas digitalizado',
  },
  fr: {
    path: '/fr/pivoter-pdf/',
    name: 'Pivoter un PDF',
    title: 'Faire pivoter un PDF et l’enregistrer',
    summary: 'Redressez les pages d’un PDF qui sont de côté ou à l’envers.',
    keywords: 'tourner rotation retourner redresser orientation paysage portrait pages scan',
  },
  de: {
    path: '/de/pdf-drehen/',
    name: 'PDF drehen',
    title: 'PDF drehen und speichern',
    summary: 'Richte Seiten eines PDFs auf, die quer oder auf dem Kopf stehen.',
    keywords: 'rotieren wenden ausrichten hochformat querformat seiten scan',
  },
  it: {
    path: '/it/ruotare-pdf/',
    name: 'Ruotare PDF',
    title: 'Ruotare PDF e salvarlo dritto',
    summary: 'Raddrizza le pagine di un PDF uscite di lato o al contrario.',
    keywords: 'girare capovolgere raddrizzare orientamento orizzontale verticale pagine scansione',
  },
};
