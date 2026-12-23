import { QrCode } from 'lucide-react';
import type { Tool } from '../../shared/tool';

export const qrCode: Tool = {
  id: 'qr-code',
  category: 'utilities',
  icon: QrCode,
  es: {
    path: '/codigo-qr/',
    name: 'Código QR',
    summary: 'Pasa un enlace, un texto o tu wifi a un código QR, normal o en 3D.',
    keywords: 'qr generar crear wifi enlace escanear ciudad 3d',
  },
  en: {
    path: '/en/qr-code/',
    name: 'QR code',
    summary: 'Turn a link, a text or your Wi-Fi into a QR code, plain or in 3D.',
    keywords: 'qr generate create wifi link url scan city 3d',
  },
  pt: {
    path: '/pt/codigo-qr/',
    name: 'Código QR',
    summary: 'Transforme um link, um texto ou seu Wi-Fi em um código QR, normal ou em 3D.',
    keywords: 'qr gerar criar wifi link escanear cidade 3d',
  },
  fr: {
    path: '/fr/code-qr/',
    name: 'Code QR',
    summary: 'Transformez un lien, un texte ou votre Wi-Fi en code QR, normal ou en 3D.',
    keywords: 'qr generer creer wifi lien scanner ville 3d',
  },
  de: {
    path: '/de/qr-code/',
    name: 'QR-Code',
    summary: 'Mach aus einem Link, einem Text oder deinem WLAN einen QR-Code, normal oder in 3D.',
    keywords: 'qr erstellen generieren wlan wifi link scannen stadt 3d',
  },
  it: {
    path: '/it/codice-qr/',
    name: 'Codice QR',
    summary: 'Trasforma un link, un testo o il tuo Wi-Fi in un codice QR, normale o in 3D.',
    keywords: 'qr generare creare wifi link scansionare citta 3d',
  },
};
