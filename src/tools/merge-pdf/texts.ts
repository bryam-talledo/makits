import { plural } from '../../shared/format';
import type { Localized } from '../../shared/i18n';

const es = {
  fileName: 'pdf-unido.pdf',
  onlyPdf: 'Aquí solo se pueden unir archivos PDF.',
  skipped: (count: number) =>
    `Se añadieron solo los PDF. ${plural('es', count, 'archivo quedó', 'archivos quedaron')} fuera.`,
  mergeFailed: 'No se pudo completar la unión. Prueba con menos archivos o con archivos más ligeros.',
  moved: (name: string, position: number, total: number) => `${name}, posición ${position} de ${total}`,
  removed: (name: string) => `${name} se quitó de la lista`,
  dropHere: 'Arrastra tus PDF aquí',
  chooseHere: 'Elige los PDF que quieres unir',
  choose: 'Elegir PDF',
  add: 'Añadir PDF',
  reading: 'Leyendo los archivos',
  finalPages: (count: number) => `El PDF final tendrá ${plural('es', count, 'página', 'páginas')}`,
  signed: 'Tiene firma digital: dejará de ser válida en el PDF unido.',
  form: 'Tiene campos rellenables: quizá no se puedan editar en el PDF unido.',
  up: (name: string) => `Subir ${name}`,
  down: (name: string) => `Bajar ${name}`,
  remove: (name: string) => `Quitar ${name}`,
  merge: 'Unir y descargar',
  merging: (current: number, total: number) => `Uniendo el archivo ${current} de ${total}`,
  removeBroken: 'Quita los archivos con problemas para poder unir el resto.',
  addAnother: 'Añade al menos otro PDF.',
  done: 'PDF unido',
};

const en: typeof es = {
  fileName: 'merged.pdf',
  onlyPdf: 'Only PDF files can be merged here.',
  skipped: (count) => `Only the PDFs were added. ${plural('en', count, 'file was', 'files were')} left out.`,
  mergeFailed: 'The merge could not be completed. Try fewer or smaller files.',
  moved: (name, position, total) => `${name}, position ${position} of ${total}`,
  removed: (name) => `${name} was removed from the list`,
  dropHere: 'Drag your PDFs here',
  chooseHere: 'Choose the PDFs you want to merge',
  choose: 'Choose PDFs',
  add: 'Add PDFs',
  reading: 'Reading the files',
  finalPages: (count) => `The final PDF will have ${plural('en', count, 'page', 'pages')}`,
  signed: 'It has a digital signature, which will no longer be valid in the merged PDF.',
  form: 'It has fillable fields, which may not be editable in the merged PDF.',
  up: (name) => `Move ${name} up`,
  down: (name) => `Move ${name} down`,
  remove: (name) => `Remove ${name}`,
  merge: 'Merge and download',
  merging: (current, total) => `Merging file ${current} of ${total}`,
  removeBroken: 'Remove the files with problems to merge the rest.',
  addAnother: 'Add at least one more PDF.',
  done: 'PDF merged',
};

export const texts: Localized<typeof es> = { es, en };
