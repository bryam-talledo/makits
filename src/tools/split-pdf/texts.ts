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

const pt: typeof es = {
  modes: { one: 'Um só PDF', groups: 'Um PDF por grupo', pages: 'Um PDF por página' },
  pages: 'Páginas',
  example: 'Por exemplo: 1-3, 5',
  help: 'Toque nas páginas ou escreva os números. Cada vírgula começa um grupo.',
  invalid: (total) => `Escreva páginas de 1 a ${formatNumber('pt', total)}, como 1-3, 5.`,
  all: 'Escolher todas',
  none: 'Desmarcar todas',
  result: 'Salvar como',
  separate: (files) => (files > 1 ? `Dividir em ${formatNumber('pt', files)} PDFs` : 'Dividir e baixar'),
  done: (files) => (files > 1 ? `${formatNumber('pt', files)} PDFs em um arquivo ZIP` : 'PDF pronto'),
  choose: 'Escolha pelo menos uma página.',
  selected: (count) => plural('pt', count, 'página escolhida', 'páginas escolhidas'),
  pagesSuffix: 'paginas',
  zipSuffix: 'dividido',
};

const fr: typeof es = {
  modes: { one: 'Un seul PDF', groups: 'Un PDF par groupe', pages: 'Un PDF par page' },
  pages: 'Pages',
  example: 'Par exemple : 1-3, 5',
  help: 'Touchez les pages ou saisissez leurs numéros. Chaque virgule commence un groupe.',
  invalid: (total) => `Saisissez des pages de 1 à ${formatNumber('fr', total)}, comme 1-3, 5.`,
  all: 'Tout choisir',
  none: 'Tout retirer',
  result: 'Enregistrer sous',
  separate: (files) => (files > 1 ? `Diviser en ${formatNumber('fr', files)} PDF` : 'Diviser et télécharger'),
  done: (files) => (files > 1 ? `${formatNumber('fr', files)} PDF dans un fichier ZIP` : 'PDF prêt'),
  choose: 'Choisissez au moins une page.',
  selected: (count) => plural('fr', count, 'page choisie', 'pages choisies'),
  pagesSuffix: 'pages',
  zipSuffix: 'divise',
};

const de: typeof es = {
  modes: { one: 'Ein einziges PDF', groups: 'Ein PDF pro Gruppe', pages: 'Ein PDF pro Seite' },
  pages: 'Seiten',
  example: 'Zum Beispiel: 1-3, 5',
  help: 'Tippe auf die Seiten oder gib ihre Nummern ein. Jedes Komma beginnt eine Gruppe.',
  invalid: (total) => `Gib Seiten von 1 bis ${formatNumber('de', total)} ein, zum Beispiel 1-3, 5.`,
  all: 'Alle wählen',
  none: 'Alle abwählen',
  result: 'Speichern als',
  separate: (files) => (files > 1 ? `In ${formatNumber('de', files)} PDFs teilen` : 'Teilen und herunterladen'),
  done: (files) => (files > 1 ? `${formatNumber('de', files)} PDFs in einer ZIP-Datei` : 'PDF fertig'),
  choose: 'Wähle mindestens eine Seite.',
  selected: (count) => plural('de', count, 'Seite gewählt', 'Seiten gewählt'),
  pagesSuffix: 'seiten',
  zipSuffix: 'geteilt',
};

const it: typeof es = {
  modes: { one: 'Un solo PDF', groups: 'Un PDF per gruppo', pages: 'Un PDF per pagina' },
  pages: 'Pagine',
  example: 'Per esempio: 1-3, 5',
  help: 'Tocca le pagine o scrivi i loro numeri. Ogni virgola inizia un gruppo.',
  invalid: (total) => `Scrivi pagine da 1 a ${formatNumber('it', total)}, come 1-3, 5.`,
  all: 'Scegli tutte',
  none: 'Togli tutte',
  result: 'Salva come',
  separate: (files) => (files > 1 ? `Dividi in ${formatNumber('it', files)} PDF` : 'Dividi e scarica'),
  done: (files) => (files > 1 ? `${formatNumber('it', files)} PDF in un file ZIP` : 'PDF pronto'),
  choose: 'Scegli almeno una pagina.',
  selected: (count) => plural('it', count, 'pagina scelta', 'pagine scelte'),
  pagesSuffix: 'pagine',
  zipSuffix: 'diviso',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
