import { EyeOff } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const redactPhoto: Tool = {
  id: 'redact-photo',
  category: 'images',
  icon: EyeOff,
  es: {
    path: '/es/tapar-datos-de-una-foto/',
    name: 'Tapar datos en una foto',
    title: 'Tapar datos en una foto sin subirla',
    summary: 'Cubre un número de documento, una dirección o una cara antes de enviar la foto.',
    keywords: 'censurar ocultar tachar borrar dni documento cara placa captura privacidad imagen',
  },
  en: {
    path: '/redact-photo/',
    name: 'Redact a photo',
    title: 'Redact a photo or screenshot without uploading it',
    summary: 'Cover an ID number, an address or a face before you send the picture.',
    keywords: 'censor hide cover black out blur id card face plate screenshot privacy image',
  },
  pt: {
    path: '/pt/ocultar-dados-em-foto/',
    name: 'Ocultar dados em uma foto',
    title: 'Ocultar dados em uma foto sem enviá-la',
    summary: 'Cubra um número de documento, um endereço ou um rosto antes de enviar a foto.',
    keywords: 'censurar esconder tarjar apagar rg cpf documento rosto placa captura privacidade imagem',
  },
  fr: {
    path: '/fr/masquer-donnees-photo/',
    name: 'Masquer des données sur une photo',
    title: 'Masquer des données sur une photo sans l’envoyer',
    summary: 'Couvrez un numéro de document, une adresse ou un visage avant d’envoyer la photo.',
    keywords: 'censurer cacher noircir caviarder carte identite visage plaque capture vie privee image',
  },
  de: {
    path: '/de/foto-schwaerzen/',
    name: 'Foto schwärzen',
    title: 'Daten in einem Foto schwärzen, ohne Upload',
    summary: 'Verdecke eine Ausweisnummer, eine Adresse oder ein Gesicht, bevor du das Foto verschickst.',
    keywords: 'zensieren verbergen abdecken schwarzen ausweis gesicht kennzeichen screenshot datenschutz bild',
  },
  it: {
    path: '/it/oscurare-dati-foto/',
    name: 'Oscurare dati in una foto',
    title: 'Oscurare i dati di una foto senza caricarla',
    summary: 'Copri un numero di documento, un indirizzo o un volto prima di inviare la foto.',
    keywords: 'censurare nascondere coprire cancellare carta identita volto targa screenshot privacy immagine',
  },
};
