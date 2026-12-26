import { WholeWord } from 'lucide-preact';
import type { Tool } from '../../shared/tool';

export const wordCounter: Tool = {
  id: 'word-counter',
  category: 'text',
  icon: WholeWord,
  es: {
    path: '/es/contar-palabras/',
    name: 'Contar palabras',
    title: 'Contador de palabras, caracteres y oraciones',
    summary: 'Palabras, caracteres, oraciones y párrafos de un texto.',
    keywords: 'contador caracteres letras espacios oraciones frases texto word count limite maximo',
  },
  en: {
    path: '/word-counter/',
    name: 'Word counter',
    title: 'Word, character and sentence counter',
    summary: 'Words, characters, sentences and paragraphs in a text.',
    keywords: 'count letters spaces characters text length limit maximum',
  },
  pt: {
    path: '/pt/contador-de-palavras/',
    name: 'Contador de palavras',
    title: 'Contador de palavras, caracteres e frases',
    summary: 'Palavras, caracteres, frases e parágrafos de um texto.',
    keywords: 'contar letras espacos oracoes tamanho texto word count limite maximo',
  },
  fr: {
    path: '/fr/compteur-de-mots/',
    name: 'Compteur de mots',
    title: 'Compteur de mots, de caractères et de phrases',
    summary: 'Mots, caractères, phrases et paragraphes d’un texte.',
    keywords: 'compter lettres espaces longueur texte word count limite maximum',
  },
  de: {
    path: '/de/woerter-zaehlen/',
    name: 'Wörter zählen',
    title: 'Wörter, Zeichen und Sätze zählen',
    summary: 'Wörter, Zeichen, Sätze und Absätze eines Textes.',
    keywords: 'zaehler buchstaben leerzeichen textlaenge word count limit maximal',
  },
  it: {
    path: '/it/contare-parole/',
    name: 'Contare parole',
    title: 'Contatore di parole, caratteri e frasi',
    summary: 'Parole, caratteri, frasi e paragrafi di un testo.',
    keywords: 'contatore lettere spazi lunghezza testo word count limite massimo',
  },
};
