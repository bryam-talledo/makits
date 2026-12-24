import { Signature } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const signPdf: Tool = {
  id: 'sign-pdf',
  category: 'pdf',
  icon: Signature,
  es: {
    path: '/firmar-pdf/',
    name: 'Firmar PDF',
    title: 'Firmar PDF online sin subir el documento',
    summary: 'Pon en un PDF tu firma, dibujada o de una foto, y también textos y la fecha.',
    keywords: 'firma rubrica contrato documento dibujar escribir texto fecha rellenar completar formulario',
  },
  en: {
    path: '/en/sign-pdf/',
    name: 'Sign PDF',
    title: 'Sign PDF online without uploading the document',
    summary: 'Put your signature on a PDF, drawn or from a photo, plus text and the date.',
    keywords: 'signature contract document draw write initials text date fill form',
  },
  pt: {
    path: '/pt/assinar-pdf/',
    name: 'Assinar PDF',
    title: 'Assinar PDF online sem enviar o documento',
    summary: 'Coloque em um PDF sua assinatura, desenhada ou de uma foto, e também textos e a data.',
    keywords: 'assinatura rubrica contrato documento desenhar escrever texto data preencher formulario',
  },
  fr: {
    path: '/fr/signer-pdf/',
    name: 'Signer un PDF',
    title: 'Signer un PDF en ligne sans envoyer le document',
    summary: 'Placez sur un PDF votre signature, dessinée ou en photo, ainsi que du texte et la date.',
    keywords: 'signature paraphe contrat document dessiner ecrire texte date remplir formulaire',
  },
  de: {
    path: '/de/pdf-unterschreiben/',
    name: 'PDF unterschreiben',
    title: 'PDF online unterschreiben, ohne es hochzuladen',
    summary: 'Setze deine Unterschrift, gezeichnet oder vom Foto, in ein PDF, dazu Text und Datum.',
    keywords: 'unterschrift signieren vertrag dokument zeichnen signatur text datum ausfuellen formular',
  },
  it: {
    path: '/it/firmare-pdf/',
    name: 'Firmare PDF',
    title: 'Firmare PDF online senza caricare il documento',
    summary: 'Metti in un PDF la tua firma, disegnata o da una foto, e anche testi e la data.',
    keywords: 'firma sigla contratto documento disegnare scrivere testo data compilare modulo',
  },
};
