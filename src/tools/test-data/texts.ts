import { formatNumber, plural } from '../../shared/format';
import type { Localized } from '../../shared/i18n';
import type { FieldKey, Format } from './processor';

/** `column` es el nombre en el archivo: sin espacios ni tildes, para usarlo en código y SQL. */
type Fields = Record<FieldKey, { label: string; column: string }>;

const esFields: Fields = {
  id: { label: 'ID', column: 'id' },
  nombres: { label: 'Nombres', column: 'nombres' },
  apellidos: { label: 'Apellidos', column: 'apellidos' },
  correo: { label: 'Correo', column: 'correo' },
  celular: { label: 'Celular', column: 'celular' },
  dni: { label: 'DNI', column: 'dni' },
  fecha_nacimiento: { label: 'Fecha de nacimiento', column: 'fecha_nacimiento' },
  ciudad: { label: 'Ciudad', column: 'ciudad' },
};

const enFields: Fields = {
  id: { label: 'ID', column: 'id' },
  nombres: { label: 'First name', column: 'first_name' },
  apellidos: { label: 'Last name', column: 'last_name' },
  correo: { label: 'Email', column: 'email' },
  celular: { label: 'Phone', column: 'phone' },
  dni: { label: 'DNI', column: 'dni' },
  fecha_nacimiento: { label: 'Date of birth', column: 'birth_date' },
  ciudad: { label: 'City', column: 'city' },
};

const esFormats: Record<Format, string> = { csv: 'CSV', json: 'JSON', sql: 'Script SQL' };
const enFormats: Record<Format, string> = { csv: 'CSV', json: 'JSON', sql: 'SQL script' };

const esDownload: Record<Format, string> = { csv: 'Descargar CSV', json: 'Descargar JSON', sql: 'Descargar script SQL' };
const enDownload: Record<Format, string> = { csv: 'Download CSV', json: 'Download JSON', sql: 'Download SQL script' };

const esFormatHelp: Record<Format, string> = {
  csv: 'Para Excel, Google Sheets o importar en otro programa.',
  json: 'Para usarlo en código o simular la respuesta de una API.',
  sql: 'Para ejecutarlo en tu base de datos.',
};
const enFormatHelp: Record<Format, string> = {
  csv: 'For Excel, Google Sheets or importing into another program.',
  json: 'For using in code or faking an API response.',
  sql: 'For running in your database.',
};

const es = {
  formats: esFormats,
  formatHelp: esFormatHelp,
  fields: esFields,
  table: 'personas',
  fileName: 'datos-de-prueba',
  data: 'Datos',
  amount: 'Cantidad de personas',
  maximum: (max: number) => `Máximo ${formatNumber('es', max)}`,
  invalidAmount: (max: number) => `Escribe un número entero de 1 a ${formatNumber('es', max)}`,
  format: 'Descargar como',
  createTable: 'Crear también la tabla',
  download: esDownload,
  copy: 'Copiar',
  copied: 'Copiado',
  copiedStatus: 'Datos copiados',
  copyFailed: 'El navegador no permitió copiar. Usa el botón de descarga.',
  preview: 'Vista previa',
  regenerate: 'Generar otros',
  swipe: 'Desliza hacia el lado para ver todo.',
  partial: (shown: number, total: number) =>
    `Ves ${shown} de ${formatNumber('es', total)}. Al copiar o descargar van todas.`,
  total: (count: number) => `${plural('es', count, 'persona', 'personas')} en total.`,
  chooseData: 'Elige al menos un dato para ver el resultado.',
  fixAmount: 'Corrige la cantidad para ver el resultado.',
  note: 'Son personas inventadas. Los correos no existen, pero un celular o un DNI puede coincidir por azar con uno real: no llames ni envíes mensajes a esos números.',
};

const en: typeof es = {
  formats: enFormats,
  formatHelp: enFormatHelp,
  fields: enFields,
  table: 'people',
  fileName: 'test-data',
  data: 'Data',
  amount: 'Number of people',
  maximum: (max) => `Up to ${formatNumber('en', max)}`,
  invalidAmount: (max) => `Enter a whole number from 1 to ${formatNumber('en', max)}`,
  format: 'Download as',
  createTable: 'Create the table too',
  download: enDownload,
  copy: 'Copy',
  copied: 'Copied',
  copiedStatus: 'Data copied',
  copyFailed: 'The browser did not allow copying. Use the download button.',
  preview: 'Preview',
  regenerate: 'Generate new ones',
  swipe: 'Swipe sideways to see everything.',
  partial: (shown, total) =>
    `Showing ${shown} of ${formatNumber('en', total)}. Copying or downloading includes them all.`,
  total: (count) => `${plural('en', count, 'person', 'people')} in total.`,
  chooseData: 'Choose at least one type of data to see the result.',
  fixAmount: 'Correct the number to see the result.',
  note: 'These people are made up, with Peruvian names, phone numbers and ID numbers (DNI). The email addresses do not exist, but a phone or DNI may match a real one by chance: do not call or message those numbers.',
};

export const texts: Localized<typeof es> = { es, en };
