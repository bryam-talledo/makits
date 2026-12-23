import { plural } from '../format';
import type { Localized } from '../i18n';

const es = {
  encrypted: 'Está protegido con contraseña. Guarda una copia sin protección y vuelve a añadirla.',
  damaged: 'No se pudo leer. Comprueba que el PDF se abra bien en tu equipo.',
  readFailed: 'No se pudieron leer los archivos. Revisa tu conexión, recarga la página e inténtalo otra vez.',
  onePdf: 'Abre un solo archivo PDF.',
  dropOne: 'Arrastra tu PDF aquí',
  chooseOne: 'Elige un PDF',
  chooseFile: 'Elegir PDF',
  changeFile: 'Cambiar de PDF',
  readingFile: 'Leyendo el archivo',
  newSigned: 'Tiene firma digital: dejará de ser válida en el PDF nuevo.',
  newForm: 'Tiene campos rellenables: quizá no se puedan editar en el PDF nuevo.',
  pages: (count: number) => plural('es', count, 'página', 'páginas'),
  page: (number: number) => `Página ${number}`,
  cancel: 'Cancelar',
  preparing: 'Preparando la descarga',
  downloadAgain: 'Descargar otra vez',
  createFailed: 'No se pudo crear el archivo. Prueba con menos páginas.',
};

const en: typeof es = {
  encrypted: 'It is password-protected. Save a copy without the password and add it again.',
  damaged: 'It could not be read. Check that the PDF opens correctly on your device.',
  readFailed: 'The files could not be read. Check your connection, reload the page and try again.',
  onePdf: 'Open a single PDF file.',
  dropOne: 'Drag your PDF here',
  chooseOne: 'Choose a PDF',
  chooseFile: 'Choose PDF',
  changeFile: 'Change PDF',
  readingFile: 'Reading the file',
  newSigned: 'It has a digital signature, which will no longer be valid in the new PDF.',
  newForm: 'It has fillable fields, which may not be editable in the new PDF.',
  pages: (count) => plural('en', count, 'page', 'pages'),
  page: (number) => `Page ${number}`,
  cancel: 'Cancel',
  preparing: 'Preparing the download',
  downloadAgain: 'Download again',
  createFailed: 'The file could not be created. Try with fewer pages.',
};

export const texts: Localized<typeof es> = { es, en };
