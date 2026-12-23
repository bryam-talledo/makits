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

const pt: typeof es = {
  notText: 'Esse arquivo não é de texto. Abra um .txt ou .md, ou cole o texto diretamente.',
  tooBig: 'O arquivo passa de 5 MB. Divida-o ou cole só a parte que quer contar.',
  unreadable: 'Não foi possível ler o arquivo. Verifique se ele continua na pasta e abra-o de novo.',
  label: 'Seu texto',
  placeholder: 'Escreva ou cole seu texto aqui',
  open: 'Abrir um .txt',
  clear: 'Limpar texto',
  words: 'Palavras',
  characters: 'Caracteres',
  noSpaces: 'Sem espaços',
  sentences: 'Frases',
  paragraphs: 'Parágrafos',
};

const fr: typeof es = {
  notText: 'Ce n’est pas un fichier texte. Ouvrez un .txt ou un .md, ou collez le texte directement.',
  tooBig: 'Le fichier dépasse 5 Mo. Divisez-le ou collez seulement la partie à compter.',
  unreadable: 'Le fichier n’a pas pu être lu. Vérifiez qu’il est toujours dans son dossier et ouvrez-le à nouveau.',
  label: 'Votre texte',
  placeholder: 'Écrivez ou collez votre texte ici',
  open: 'Ouvrir un .txt',
  clear: 'Effacer le texte',
  words: 'Mots',
  characters: 'Caractères',
  noSpaces: 'Sans espaces',
  sentences: 'Phrases',
  paragraphs: 'Paragraphes',
};

const de: typeof es = {
  notText: 'Das ist keine Textdatei. Öffne eine .txt- oder .md-Datei oder füge den Text direkt ein.',
  tooBig: 'Die Datei ist größer als 5 MB. Teile sie oder füge nur den Teil ein, den du zählen möchtest.',
  unreadable: 'Die Datei konnte nicht gelesen werden. Prüfe, ob sie noch in ihrem Ordner liegt, und öffne sie erneut.',
  label: 'Dein Text',
  placeholder: 'Schreibe oder füge deinen Text hier ein',
  open: '.txt öffnen',
  clear: 'Text löschen',
  words: 'Wörter',
  characters: 'Zeichen',
  noSpaces: 'Ohne Leerzeichen',
  sentences: 'Sätze',
  paragraphs: 'Absätze',
};

const it: typeof es = {
  notText: 'Questo non è un file di testo. Apri un .txt o un .md, oppure incolla il testo direttamente.',
  tooBig: 'Il file supera i 5 MB. Dividilo o incolla solo la parte da contare.',
  unreadable: 'Non è stato possibile leggere il file. Controlla che sia ancora nella sua cartella e riaprilo.',
  label: 'Il tuo testo',
  placeholder: 'Scrivi o incolla qui il tuo testo',
  open: 'Apri un .txt',
  clear: 'Cancella testo',
  words: 'Parole',
  characters: 'Caratteri',
  noSpaces: 'Senza spazi',
  sentences: 'Frasi',
  paragraphs: 'Paragrafi',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
