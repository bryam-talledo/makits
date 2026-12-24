import { ImageDown } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const compressImages: Tool = {
  id: 'compress-images',
  category: 'images',
  icon: ImageDown,
  es: {
    path: '/comprimir-imagenes/',
    name: 'Comprimir y convertir imágenes',
    title: 'Comprimir imágenes y convertir a JPG, PNG o WebP',
    summary: 'Baja el peso o el tamaño de tus fotos y pásalas a JPG, PNG o WebP.',
    keywords: 'reducir redimensionar achicar optimizar peso kb foto formato heic compress resize',
  },
  en: {
    path: '/en/compress-images/',
    name: 'Compress and convert images',
    title: 'Compress images and convert to JPG, PNG or WebP',
    summary: 'Make your photos lighter or smaller and turn them into JPG, PNG or WebP.',
    keywords: 'reduce resize shrink optimize weight kb photo picture format heic',
  },
  pt: {
    path: '/pt/comprimir-imagens/',
    name: 'Comprimir e converter imagens',
    title: 'Comprimir imagens e converter para JPG, PNG ou WebP',
    summary: 'Reduza o peso ou o tamanho das suas fotos e passe para JPG, PNG ou WebP.',
    keywords: 'reduzir redimensionar diminuir otimizar peso kb foto formato heic',
  },
  fr: {
    path: '/fr/compresser-images/',
    name: 'Compresser et convertir des images',
    title: 'Compresser des images et convertir en JPG, PNG, WebP',
    summary: 'Allégez ou réduisez vos photos et passez-les en JPG, PNG ou WebP.',
    keywords: 'reduire redimensionner optimiser poids ko photo format heic',
  },
  de: {
    path: '/de/bilder-komprimieren/',
    name: 'Bilder komprimieren und umwandeln',
    title: 'Bilder komprimieren und in JPG, PNG, WebP umwandeln',
    summary: 'Mach deine Fotos leichter oder kleiner und wandle sie in JPG, PNG oder WebP um.',
    keywords: 'verkleinern groesse aendern optimieren gewicht kb foto format heic',
  },
  it: {
    path: '/it/comprimere-immagini/',
    name: 'Comprimere e convertire immagini',
    title: 'Comprimere immagini e convertire in JPG, PNG o WebP',
    summary: 'Riduci il peso o le dimensioni delle tue foto e passale in JPG, PNG o WebP.',
    keywords: 'ridimensionare rimpicciolire ottimizzare peso kb foto formato heic',
  },
};
