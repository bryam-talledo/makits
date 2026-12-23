import { ArrowUpDown } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const organizePdf: Tool = {
  id: 'organize-pdf',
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
  pt: {
    path: '/pt/organizar-pdf/',
    name: 'Organizar PDF',
    summary: 'Mude as páginas de um PDF de lugar ou tire as que sobram.',
    keywords: 'ordenar reordenar mover excluir apagar paginas posicao',
  },
  fr: {
    path: '/fr/organiser-pdf/',
    name: 'Organiser un PDF',
    summary: 'Déplacez les pages d’un PDF ou retirez celles en trop.',
    keywords: 'ordonner reorganiser trier supprimer deplacer pages ordre position',
  },
  de: {
    path: '/de/pdf-ordnen/',
    name: 'PDF ordnen',
    summary: 'Verschiebe die Seiten eines PDFs oder entferne überflüssige.',
    keywords: 'sortieren neu anordnen loeschen verschieben seiten reihenfolge position',
  },
  it: {
    path: '/it/riordinare-pdf/',
    name: 'Riordinare PDF',
    summary: 'Sposta le pagine di un PDF o togli quelle di troppo.',
    keywords: 'organizzare ordinare spostare eliminare cancellare pagine posizione',
  },
};
