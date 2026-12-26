import { Hash } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const numberPdf: Tool = {
  id: 'number-pdf',
  category: 'pdf',
  icon: Hash,
  es: {
    path: '/es/numerar-pdf/',
    name: 'Numerar PDF',
    title: 'Numerar PDF: poner números de página',
    summary: 'Pon números a las páginas de un PDF, también al revés o sin contar la portada.',
    keywords: 'numero numeracion enumerar foliar folio pie de pagina portada descendente inverso orden',
  },
  en: {
    path: '/number-pdf/',
    name: 'Number PDF pages',
    title: 'Add page numbers to a PDF',
    summary: 'Add page numbers to a PDF, also in reverse or without counting the cover.',
    keywords: 'numbering pagination footer header cover descending reverse countdown order',
  },
  pt: {
    path: '/pt/numerar-pdf/',
    name: 'Numerar PDF',
    title: 'Numerar PDF: colocar números de página',
    summary: 'Coloque números nas páginas de um PDF, também ao contrário ou sem contar a capa.',
    keywords: 'numero numeracao paginar folha rodape capa decrescente inverso ordem',
  },
  fr: {
    path: '/fr/numeroter-pdf/',
    name: 'Numéroter un PDF',
    title: 'Numéroter les pages d’un PDF',
    summary: 'Ajoutez des numéros de page à un PDF, même à l’envers ou sans compter la couverture.',
    keywords: 'numero numerotation pagination pied de page couverture decroissant inverse ordre',
  },
  de: {
    path: '/de/pdf-nummerieren/',
    name: 'PDF nummerieren',
    title: 'PDF nummerieren: Seitenzahlen einfügen',
    summary: 'Füge einem PDF Seitenzahlen hinzu, auch rückwärts oder ohne das Deckblatt.',
    keywords: 'seitenzahl seitennummer nummerierung paginieren fusszeile deckblatt absteigend umgekehrt reihenfolge',
  },
  it: {
    path: '/it/numerare-pdf/',
    name: 'Numerare PDF',
    title: 'Numerare PDF: inserire i numeri di pagina',
    summary: 'Metti i numeri alle pagine di un PDF, anche al contrario o senza contare la copertina.',
    keywords: 'numero numerazione paginazione pie di pagina copertina decrescente inverso ordine',
  },
};
