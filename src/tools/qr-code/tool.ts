import { QrCode } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const qrCode: Tool = {
  id: 'qr-code',
  category: 'utilities',
  icon: QrCode,
  es: {
    path: '/codigo-qr/',
    name: 'Código QR',
    title: 'Generador de código QR para enlaces y wifi, también 3D',
    summary: 'Pasa un enlace, un texto o tu wifi a un código QR, normal o en 3D.',
    keywords: 'qr generar crear wifi enlace escanear ciudad 3d',
  },
  en: {
    path: '/en/qr-code/',
    name: 'QR code',
    title: 'QR code generator for links and Wi-Fi, also in 3D',
    summary: 'Turn a link, a text or your Wi-Fi into a QR code, plain or in 3D.',
    keywords: 'qr generate create wifi link url scan city 3d',
  },
  pt: {
    path: '/pt/codigo-qr/',
    name: 'Código QR',
    title: 'Gerador de código QR para links e Wi-Fi, também em 3D',
    summary: 'Transforme um link, um texto ou seu Wi-Fi em um código QR, normal ou em 3D.',
    keywords: 'qr gerar criar wifi link escanear cidade 3d',
  },
  fr: {
    path: '/fr/code-qr/',
    name: 'Code QR',
    title: 'Générateur de code QR pour liens et Wi-Fi, aussi en 3D',
    summary: 'Transformez un lien, un texte ou votre Wi-Fi en code QR, normal ou en 3D.',
    keywords: 'qr generer creer wifi lien scanner ville 3d',
  },
  de: {
    path: '/de/qr-code/',
    name: 'QR-Code',
    title: 'QR-Code-Generator für Links und WLAN, auch in 3D',
    summary: 'Mach aus einem Link, einem Text oder deinem WLAN einen QR-Code, normal oder in 3D.',
    keywords: 'qr erstellen generieren wlan wifi link scannen stadt 3d',
  },
  it: {
    path: '/it/codice-qr/',
    name: 'Codice QR',
    title: 'Generatore di codici QR per link e Wi-Fi, anche in 3D',
    summary: 'Trasforma un link, un testo o il tuo Wi-Fi in un codice QR, normale o in 3D.',
    keywords: 'qr generare creare wifi link scansionare citta 3d',
  },
};
