import { MapPinOff } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const cleanPhotos: Tool = {
  id: 'clean-photos',
  category: 'images',
  icon: MapPinOff,
  es: {
    path: '/es/quitar-datos-de-fotos/',
    name: 'Quitar datos de fotos',
    title: 'Quitar metadatos y ubicación de fotos sin subirlas',
    summary: 'Mira qué datos ocultos llevan tus fotos, como el lugar o la cámara, y quítalos.',
    keywords: 'metadatos exif ubicacion gps privacidad borrar limpiar imagen',
  },
  en: {
    path: '/remove-photo-data/',
    name: 'Remove photo data',
    title: 'Remove metadata and location from photos, no upload',
    summary: 'See the hidden data in your photos, such as the place or the camera, and remove it.',
    keywords: 'metadata exif location gps privacy delete clean strip image',
  },
  pt: {
    path: '/pt/remover-dados-de-fotos/',
    name: 'Remover dados de fotos',
    title: 'Remover metadados e localização de fotos sem enviá-las',
    summary: 'Veja que dados ocultos suas fotos têm, como o lugar ou a câmera, e remova-os.',
    keywords: 'metadados exif localizacao gps privacidade apagar limpar imagem',
  },
  fr: {
    path: '/fr/supprimer-donnees-photos/',
    name: 'Supprimer les données des photos',
    title: 'Supprimer les métadonnées et le lieu des photos',
    summary: 'Voyez les données cachées de vos photos, comme le lieu ou l’appareil, et supprimez-les.',
    keywords: 'metadonnees exif localisation gps vie privee effacer nettoyer image',
  },
  de: {
    path: '/de/fotodaten-entfernen/',
    name: 'Fotodaten entfernen',
    title: 'Metadaten und Standort aus Fotos entfernen',
    summary: 'Sieh, welche versteckten Daten deine Fotos enthalten, etwa Ort oder Kamera, und entferne sie.',
    keywords: 'metadaten exif standort gps datenschutz loeschen bereinigen bild',
  },
  it: {
    path: '/it/rimuovere-dati-foto/',
    name: 'Rimuovere dati dalle foto',
    title: 'Rimuovere metadati e posizione dalle foto',
    summary: 'Guarda quali dati nascosti hanno le tue foto, come il luogo o la fotocamera, e toglili.',
    keywords: 'metadati exif posizione gps privacy cancellare pulire immagine',
  },
};
