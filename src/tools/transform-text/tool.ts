import { CaseSensitive } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const transformText: Tool = {
  id: 'transform-text',
  category: 'text',
  icon: CaseSensitive,
  es: {
    path: '/transformar-texto/',
    name: 'Transformar texto',
    title: 'Convertir texto a mayúsculas, camelCase y snake_case',
    summary: 'Cambia entre mayúsculas, minúsculas, snake_case, camelCase y más, y quita espacios.',
    keywords: 'convertir formato pascal kebab constant case titulo variables eliminar espacios limpiar ordenar lineas alfabeticamente quitar repetidas duplicados buscar reemplazar',
  },
  en: {
    path: '/en/transform-text/',
    name: 'Transform text',
    title: 'Case converter: uppercase, camelCase and snake_case',
    summary: 'Switch between uppercase, lowercase, snake_case, camelCase and more, and remove spaces.',
    keywords: 'convert case converter format pascal kebab constant title variables whitespace trim clean sort lines alphabetically remove duplicates find replace',
  },
  pt: {
    path: '/pt/transformar-texto/',
    name: 'Transformar texto',
    title: 'Converter texto em maiúsculas, camelCase e snake_case',
    summary: 'Mude entre maiúsculas, minúsculas, snake_case, camelCase e mais, e remova espaços.',
    keywords: 'converter formato pascal kebab constant case titulo variaveis eliminar espacos limpar ordenar linhas remover duplicadas localizar substituir',
  },
  fr: {
    path: '/fr/transformer-texte/',
    name: 'Transformer un texte',
    title: 'Convertir un texte en majuscules, camelCase, snake_case',
    summary: 'Passez en majuscules, minuscules, snake_case, camelCase et plus, et retirez des espaces.',
    keywords: 'convertir format casse pascal kebab constant case titre variables supprimer espaces nettoyer trier lignes doublons rechercher remplacer',
  },
  de: {
    path: '/de/text-umwandeln/',
    name: 'Text umwandeln',
    title: 'Text in Großbuchstaben, camelCase und snake_case',
    summary: 'Wechsle zwischen Großbuchstaben, Kleinbuchstaben, snake_case, camelCase und mehr, und entferne Leerzeichen.',
    keywords: 'konvertieren format gross klein schreibung pascal kebab constant case titel variablen bereinigen zeilen sortieren duplikate suchen ersetzen',
  },
  it: {
    path: '/it/trasformare-testo/',
    name: 'Trasformare testo',
    title: 'Convertire testo in maiuscolo, camelCase e snake_case',
    summary: 'Passa tra maiuscole, minuscole, snake_case, camelCase e altri, e togli gli spazi.',
    keywords: 'convertire formato pascal kebab constant case titolo variabili eliminare spazi pulire ordinare righe doppioni trova sostituisci',
  },
};
