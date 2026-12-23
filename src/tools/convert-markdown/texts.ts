import type { Localized } from '../../shared/i18n';
import type { View } from './ConvertMarkdown';

const esViews: Record<View, string> = { preview: 'Vista previa', html: 'HTML', text: 'Texto sin formato' };
const esHelp: Record<View, string> = {
  preview:
    'Se abrirá la ventana de imprimir: elige «Guardar como PDF». Si sale la dirección de la página en los bordes, quita «Encabezados y pies de página». De las imágenes de internet solo se ve su descripción, porque Makits no se conecta a otros sitios.',
  html: 'Aquí ves solo el contenido. El archivo que descargas es una página completa, lista para abrir.',
  text: 'Sin símbolos de Markdown. Las tablas se pueden pegar en una hoja de cálculo.',
};

const es = {
  label: 'Tu Markdown',
  placeholder: '# Un título\n\nEscribe o pega tu texto, con **negritas**, listas y [enlaces](https://ejemplo.com).',
  open: 'Abrir archivo',
  clear: 'Borrar texto',
  result: 'Resultado',
  views: esViews,
  help: esHelp,
  empty: 'Aquí verás el resultado',
  pdf: 'Guardar como PDF',
  copy: 'Copiar resultado',
  download: 'Descargar',
  downloadResult: 'Descargar resultado',
  /** Lo que se añade al nombre del archivo original. */
  suffix: 'convertido',
  /** Nombre si el texto no viene de un archivo. */
  fileName: 'markdown',
  tooBig: 'El archivo pesa más de 2 MB. Abre uno más pequeño.',
  notText: 'Ese archivo no es de texto. Elige uno .md o .txt.',
  unreadable: 'No se pudo leer el archivo. Inténtalo otra vez.',
};

const en: typeof es = {
  label: 'Your Markdown',
  placeholder: '# A title\n\nType or paste your text, with **bold**, lists and [links](https://example.com).',
  open: 'Open file',
  clear: 'Clear text',
  result: 'Result',
  views: { preview: 'Preview', html: 'HTML', text: 'Plain text' },
  help: {
    preview:
      'The print window will open: choose “Save as PDF”. If the page address shows in the margins, turn off “Headers and footers”. Images from the internet only show their description, because Makits does not connect to other sites.',
    html: 'Here you see only the content. The file you download is a complete page, ready to open.',
    text: 'Without Markdown symbols. Tables can be pasted into a spreadsheet.',
  },
  empty: 'You will see the result here',
  pdf: 'Save as PDF',
  copy: 'Copy result',
  download: 'Download',
  downloadResult: 'Download result',
  suffix: 'converted',
  fileName: 'markdown',
  tooBig: 'The file is larger than 2 MB. Open a smaller one.',
  notText: 'That is not a text file. Choose a .md or .txt file.',
  unreadable: 'The file could not be read. Try again.',
};

const pt: typeof es = {
  label: 'Seu Markdown',
  placeholder: '# Um título\n\nEscreva ou cole seu texto, com **negrito**, listas e [links](https://exemplo.com).',
  open: 'Abrir arquivo',
  clear: 'Limpar texto',
  result: 'Resultado',
  views: { preview: 'Prévia', html: 'HTML', text: 'Texto simples' },
  help: {
    preview:
      'A janela de impressão vai abrir: escolha “Salvar como PDF”. Se o endereço da página aparecer nas margens, desmarque “Cabeçalhos e rodapés”. Das imagens da internet só aparece a descrição, porque o Makits não se conecta a outros sites.',
    html: 'Aqui você vê só o conteúdo. O arquivo que você baixa é uma página completa, pronta para abrir.',
    text: 'Sem os símbolos do Markdown. As tabelas podem ser coladas em uma planilha.',
  },
  empty: 'Aqui você verá o resultado',
  pdf: 'Salvar como PDF',
  copy: 'Copiar resultado',
  download: 'Baixar',
  downloadResult: 'Baixar resultado',
  suffix: 'convertido',
  fileName: 'markdown',
  tooBig: 'O arquivo tem mais de 2 MB. Abra um menor.',
  notText: 'Esse arquivo não é de texto. Escolha um .md ou .txt.',
  unreadable: 'Não foi possível ler o arquivo. Tente de novo.',
};

const fr: typeof es = {
  label: 'Votre Markdown',
  placeholder: '# Un titre\n\nÉcrivez ou collez votre texte, avec du **gras**, des listes et des [liens](https://exemple.com).',
  open: 'Ouvrir un fichier',
  clear: 'Effacer le texte',
  result: 'Résultat',
  views: { preview: 'Aperçu', html: 'HTML', text: 'Texte brut' },
  help: {
    preview:
      'La fenêtre d’impression va s’ouvrir : choisissez « Enregistrer au format PDF ». Si l’adresse de la page apparaît dans les marges, décochez « En-têtes et pieds de page ». Pour les images d’internet, seule la description s’affiche, car Makits ne se connecte pas à d’autres sites.',
    html: 'Ici, vous ne voyez que le contenu. Le fichier téléchargé est une page complète, prête à ouvrir.',
    text: 'Sans les symboles Markdown. Les tableaux peuvent être collés dans une feuille de calcul.',
  },
  empty: 'Le résultat s’affichera ici',
  pdf: 'Enregistrer en PDF',
  copy: 'Copier le résultat',
  download: 'Télécharger',
  downloadResult: 'Télécharger le résultat',
  suffix: 'converti',
  fileName: 'markdown',
  tooBig: 'Le fichier dépasse 2 Mo. Ouvrez-en un plus petit.',
  notText: 'Ce n’est pas un fichier texte. Choisissez un fichier .md ou .txt.',
  unreadable: 'Impossible de lire le fichier. Réessayez.',
};

const de: typeof es = {
  label: 'Dein Markdown',
  placeholder: '# Ein Titel\n\nSchreibe oder füge deinen Text ein, mit **Fettschrift**, Listen und [Links](https://beispiel.de).',
  open: 'Datei öffnen',
  clear: 'Text löschen',
  result: 'Ergebnis',
  views: { preview: 'Vorschau', html: 'HTML', text: 'Reiner Text' },
  help: {
    preview:
      'Das Druckfenster öffnet sich: Wähle „Als PDF speichern“. Falls die Adresse der Seite am Rand steht, schalte „Kopf- und Fußzeilen“ aus. Von Bildern aus dem Internet siehst du nur die Beschreibung, weil Makits sich nicht mit anderen Seiten verbindet.',
    html: 'Hier siehst du nur den Inhalt. Die heruntergeladene Datei ist eine vollständige Seite, die du direkt öffnen kannst.',
    text: 'Ohne Markdown-Zeichen. Tabellen lassen sich in eine Tabellenkalkulation einfügen.',
  },
  empty: 'Hier siehst du das Ergebnis',
  pdf: 'Als PDF speichern',
  copy: 'Ergebnis kopieren',
  download: 'Herunterladen',
  downloadResult: 'Ergebnis herunterladen',
  suffix: 'umgewandelt',
  fileName: 'markdown',
  tooBig: 'Die Datei ist größer als 2 MB. Öffne eine kleinere.',
  notText: 'Das ist keine Textdatei. Wähle eine .md- oder .txt-Datei.',
  unreadable: 'Die Datei konnte nicht gelesen werden. Versuche es noch einmal.',
};

const it: typeof es = {
  label: 'Il tuo Markdown',
  placeholder: '# Un titolo\n\nScrivi o incolla il tuo testo, con **grassetto**, elenchi e [link](https://esempio.com).',
  open: 'Apri file',
  clear: 'Cancella testo',
  result: 'Risultato',
  views: { preview: 'Anteprima', html: 'HTML', text: 'Testo semplice' },
  help: {
    preview:
      'Si aprirà la finestra di stampa: scegli “Salva come PDF”. Se ai margini compare l’indirizzo della pagina, togli “Intestazioni e piè di pagina”. Delle immagini da internet si vede solo la descrizione, perché Makits non si collega ad altri siti.',
    html: 'Qui vedi solo il contenuto. Il file che scarichi è una pagina completa, pronta da aprire.',
    text: 'Senza i simboli di Markdown. Le tabelle si possono incollare in un foglio di calcolo.',
  },
  empty: 'Qui vedrai il risultato',
  pdf: 'Salva come PDF',
  copy: 'Copia risultato',
  download: 'Scarica',
  downloadResult: 'Scarica risultato',
  suffix: 'convertito',
  fileName: 'markdown',
  tooBig: 'Il file supera i 2 MB. Aprine uno più piccolo.',
  notText: 'Non è un file di testo. Scegline uno .md o .txt.',
  unreadable: 'Non è stato possibile leggere il file. Riprova.',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
