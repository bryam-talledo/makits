import { formatNumber, plural } from '../../shared/format';
import type { Localized } from '../../shared/i18n';
import type { Mode } from './processor';

const esModes: Record<Mode, string> = { one: 'Un solo PDF', groups: 'Un PDF por grupo', pages: 'Un PDF por página' };
const enModes: Record<Mode, string> = { one: 'A single PDF', groups: 'One PDF per group', pages: 'One PDF per page' };

const es = {
  modes: esModes,
  pages: 'Páginas',
  example: 'Por ejemplo: 1-3, 5',
  help: 'Toca las páginas o escribe sus números. Cada coma empieza un grupo.',
  invalid: (total: number) => `Escribe páginas del 1 al ${formatNumber('es', total)}, como 1-3, 5.`,
  all: 'Elegir todas',
  none: 'Quitar todas',
  result: 'Guardar como',
  separate: (files: number) => (files > 1 ? `Separar en ${formatNumber('es', files)} PDF` : 'Separar y descargar'),
  done: (files: number) => (files > 1 ? `${formatNumber('es', files)} PDF en un archivo ZIP` : 'PDF listo'),
  choose: 'Elige al menos una página.',
  selected: (count: number) => plural('es', count, 'página elegida', 'páginas elegidas'),
  pagesSuffix: 'paginas',
  zipSuffix: 'separado',
};

const en: typeof es = {
  modes: enModes,
  pages: 'Pages',
  example: 'For example: 1-3, 5',
  help: 'Tap the pages or type their numbers. Each comma starts a group.',
  invalid: (total) => `Enter pages from 1 to ${formatNumber('en', total)}, like 1-3, 5.`,
  all: 'Choose all',
  none: 'Clear all',
  result: 'Save as',
  separate: (files) => (files > 1 ? `Split into ${formatNumber('en', files)} PDFs` : 'Split and download'),
  done: (files) => (files > 1 ? `${formatNumber('en', files)} PDFs in a ZIP file` : 'PDF ready'),
  choose: 'Choose at least one page.',
  selected: (count) => plural('en', count, 'page chosen', 'pages chosen'),
  pagesSuffix: 'pages',
  zipSuffix: 'split',
};

export const texts: Localized<typeof es> = { es, en };
