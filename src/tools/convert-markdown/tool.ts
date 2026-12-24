import { FileOutput } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const convertMarkdown: Tool = {
  id: 'convert-markdown',
  category: 'text',
  icon: FileOutput,
  es: {
    path: '/convertir-markdown/',
    name: 'Convertir Markdown',
    title: 'Convertir Markdown a PDF y HTML online',
    summary: 'Mira cómo queda tu Markdown y pásalo a PDF, HTML o texto sin formato.',
    keywords: 'md convertidor vista previa visor readme exportar imprimir conversor',
  },
  en: {
    path: '/en/convert-markdown/',
    name: 'Convert Markdown',
    title: 'Convert Markdown to PDF and HTML online',
    summary: 'See how your Markdown looks and turn it into PDF, HTML or plain text.',
    keywords: 'md converter preview viewer readme export print',
  },
  pt: {
    path: '/pt/converter-markdown/',
    name: 'Converter Markdown',
    title: 'Converter Markdown para PDF e HTML online',
    summary: 'Veja como fica o seu Markdown e passe para PDF, HTML ou texto simples.',
    keywords: 'md conversor previa visualizador readme exportar imprimir',
  },
  fr: {
    path: '/fr/convertir-markdown/',
    name: 'Convertir du Markdown',
    title: 'Convertir du Markdown en PDF et HTML en ligne',
    summary: 'Voyez le rendu de votre Markdown et passez-le en PDF, HTML ou texte brut.',
    keywords: 'md convertisseur apercu visionneuse readme exporter imprimer',
  },
  de: {
    path: '/de/markdown-umwandeln/',
    name: 'Markdown umwandeln',
    title: 'Markdown online in PDF und HTML umwandeln',
    summary: 'Sieh dir dein Markdown an und wandle es in PDF, HTML oder reinen Text um.',
    keywords: 'md konvertieren konverter vorschau readme exportieren drucken',
  },
  it: {
    path: '/it/convertire-markdown/',
    name: 'Convertire Markdown',
    title: 'Convertire Markdown in PDF e HTML online',
    summary: 'Guarda come viene il tuo Markdown e passalo in PDF, HTML o testo semplice.',
    keywords: 'md convertitore anteprima visualizzatore readme esportare stampare',
  },
};
