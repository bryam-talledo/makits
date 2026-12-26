import { Files } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const mergePdf: Tool = {
  id: 'merge-pdf',
  category: 'pdf',
  icon: Files,
  es: {
    path: '/es/unir-pdf/',
    name: 'Unir PDF',
    title: 'Unir PDF sin subir tus archivos',
    summary: 'Junta varios PDF en uno, en el orden que elijas.',
    keywords: 'juntar combinar fusionar documentos archivos merge',
  },
  en: {
    path: '/merge-pdf/',
    name: 'Merge PDF',
    title: 'Merge PDF without uploading your files',
    summary: 'Join several PDFs into one, in the order you choose.',
    keywords: 'join combine documents files unir',
  },
  pt: {
    path: '/pt/juntar-pdf/',
    name: 'Juntar PDF',
    title: 'Juntar PDF sem enviar seus arquivos',
    summary: 'Junte vários PDFs em um só, na ordem que quiser.',
    keywords: 'unir combinar mesclar documentos arquivos merge',
  },
  fr: {
    path: '/fr/fusionner-pdf/',
    name: 'Fusionner des PDF',
    title: 'Fusionner des PDF sans envoyer vos fichiers',
    summary: 'Réunissez plusieurs PDF en un seul, dans l’ordre de votre choix.',
    keywords: 'joindre combiner assembler documents fichiers merge',
  },
  de: {
    path: '/de/pdf-zusammenfuegen/',
    name: 'PDF zusammenfügen',
    title: 'PDF zusammenfügen, ohne Dateien hochzuladen',
    summary: 'Füge mehrere PDFs in beliebiger Reihenfolge zu einem zusammen.',
    keywords: 'verbinden kombinieren vereinen dokumente dateien merge',
  },
  it: {
    path: '/it/unire-pdf/',
    name: 'Unire PDF',
    title: 'Unire PDF senza caricare i tuoi file',
    summary: 'Unisci più PDF in uno solo, nell’ordine che preferisci.',
    keywords: 'combinare fondere documenti file merge',
  },
};
