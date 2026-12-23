import { Signature } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const signPdf: Tool = {
  id: 'sign-pdf',
  category: 'pdf',
  icon: Signature,
  es: {
    path: '/firmar-pdf/',
    name: 'Firmar PDF',
    summary: 'Dibuja tu firma, o usa una foto de ella, y ponla en un PDF.',
    keywords: 'firma rubrica contrato documento dibujar escribir',
  },
  en: {
    path: '/en/sign-pdf/',
    name: 'Sign PDF',
    summary: 'Draw your signature, or use a photo of it, and put it on a PDF.',
    keywords: 'signature contract document draw write initials',
  },
  pt: {
    path: '/pt/assinar-pdf/',
    name: 'Assinar PDF',
    summary: 'Desenhe sua assinatura, ou use uma foto dela, e coloque-a em um PDF.',
    keywords: 'assinatura rubrica contrato documento desenhar escrever',
  },
  fr: {
    path: '/fr/signer-pdf/',
    name: 'Signer un PDF',
    summary: 'Dessinez votre signature, ou utilisez une photo, et placez-la sur un PDF.',
    keywords: 'signature paraphe contrat document dessiner ecrire',
  },
  de: {
    path: '/de/pdf-unterschreiben/',
    name: 'PDF unterschreiben',
    summary: 'Zeichne deine Unterschrift oder nutze ein Foto davon und setze sie in ein PDF.',
    keywords: 'unterschrift signieren vertrag dokument zeichnen signatur',
  },
  it: {
    path: '/it/firmare-pdf/',
    name: 'Firmare PDF',
    summary: 'Disegna la tua firma, o usa una sua foto, e mettila in un PDF.',
    keywords: 'firma sigla contratto documento disegnare scrivere',
  },
};
