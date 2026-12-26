import { ArrowUpDown } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const organizePdf: Tool = {
  id: 'organize-pdf',
  category: 'pdf',
  icon: ArrowUpDown,
  es: {
    path: '/es/ordenar-pdf/',
    name: 'Ordenar PDF',
    title: 'Ordenar y eliminar páginas de un PDF',
    summary: 'Cambia de lugar las páginas de un PDF o quita las que sobran.',
    keywords: 'organizar reordenar mover eliminar borrar paginas posicion',
  },
  en: {
    path: '/organize-pdf/',
    name: 'Organize PDF',
    title: 'Reorder and delete PDF pages',
    summary: 'Move the pages of a PDF around, or remove the ones you do not need.',
    keywords: 'reorder sort arrange delete move pages order position',
  },
  pt: {
    path: '/pt/organizar-pdf/',
    name: 'Organizar PDF',
    title: 'Organizar e excluir páginas de um PDF',
    summary: 'Mude as páginas de um PDF de lugar ou tire as que sobram.',
    keywords: 'ordenar reordenar mover excluir apagar paginas posicao',
  },
  fr: {
    path: '/fr/organiser-pdf/',
    name: 'Organiser un PDF',
    title: 'Réorganiser et supprimer les pages d’un PDF',
    summary: 'Déplacez les pages d’un PDF ou retirez celles en trop.',
    keywords: 'ordonner reorganiser trier supprimer deplacer pages ordre position',
  },
  de: {
    path: '/de/pdf-ordnen/',
    name: 'PDF ordnen',
    title: 'PDF-Seiten ordnen und löschen',
    summary: 'Verschiebe die Seiten eines PDFs oder entferne überflüssige.',
    keywords: 'sortieren neu anordnen loeschen verschieben seiten reihenfolge position',
  },
  it: {
    path: '/it/riordinare-pdf/',
    name: 'Riordinare PDF',
    title: 'Riordinare ed eliminare pagine di un PDF',
    summary: 'Sposta le pagine di un PDF o togli quelle di troppo.',
    keywords: 'organizzare ordinare spostare eliminare cancellare pagine posizione',
  },
};
