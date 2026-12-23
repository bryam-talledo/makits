import type { Localized } from '../../shared/i18n';

const es = {
  notText: 'Ese archivo no es de texto. Abre un .txt o .md, o pega el texto directamente.',
  tooBig: 'El archivo pasa de 5 MB. Divídelo o pega solo la parte que quieres contar.',
  unreadable: 'No se pudo leer el archivo. Comprueba que siga en su carpeta y vuelve a abrirlo.',
  label: 'Tu texto',
  placeholder: 'Escribe o pega tu texto aquí',
  open: 'Abrir un .txt',
  clear: 'Borrar texto',
  words: 'Palabras',
  characters: 'Caracteres',
  noSpaces: 'Sin espacios',
  sentences: 'Oraciones',
  paragraphs: 'Párrafos',
};

const en: typeof es = {
  notText: 'That is not a text file. Open a .txt or .md file, or paste the text here.',
  tooBig: 'The file is larger than 5 MB. Split it, or paste only the part you want to count.',
  unreadable: 'The file could not be read. Check that it is still in its folder and open it again.',
  label: 'Your text',
  placeholder: 'Type or paste your text here',
  open: 'Open a .txt',
  clear: 'Clear text',
  words: 'Words',
  characters: 'Characters',
  noSpaces: 'No spaces',
  sentences: 'Sentences',
  paragraphs: 'Paragraphs',
};

export const texts: Localized<typeof es> = { es, en };
