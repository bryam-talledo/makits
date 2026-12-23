import { plural } from '../shared/format';
import type { Localized } from '../shared/i18n';
import type { Category } from '../shared/tool';

const esCategories: Record<Category, string> = { text: 'Texto', data: 'Datos', utilities: 'Utilidades', pdf: 'PDF' };
const enCategories: Record<Category, string> = { text: 'Text', data: 'Data', utilities: 'Utilities', pdf: 'PDF' };

const es = {
  categories: esCategories,
  /** Nombre del filtro en la dirección: ?tipo=texto */
  filterParam: 'tipo',
  pageTitle: 'Makits | Herramientas para el día a día en tu navegador',
  pageDescription:
    'Herramientas sencillas para textos, datos, contraseñas, colores y archivos. Funcionan en tu navegador, sin subir nada a un servidor.',
  heading: '¿Qué necesitas hacer hoy?',
  intro: 'Herramientas sencillas para el día a día, directo en tu navegador.',
  action: 'Ver herramientas',
  tools: 'Herramientas',
  filterLabel: 'Filtrar por tipo',
  all: 'Todas',
  searchLabel: 'Buscar herramientas',
  search: 'Buscar',
  count: (count: number) => plural('es', count, 'herramienta', 'herramientas'),
  noResults: (query: string, category?: string) => `No encontramos «${query}»${category ? ` en ${category}` : ''}.`,
  showAll: 'Ver todas las herramientas',
  haveFile: '¿Ya tienes un archivo?',
  openFile: 'Ábrelo',
  openFileEnd: 'y te llevamos a su herramienta.',
  cannotOpen: 'Por ahora puedes abrir uno o varios PDF, o un solo archivo de texto (.txt o .md).',
  drop: 'Suelta el archivo para abrirlo',
  opening: 'Abriendo la herramienta',
  whatToDo: '¿Qué quieres hacer con tu PDF?',
};

const en: typeof es = {
  categories: enCategories,
  filterParam: 'type',
  pageTitle: 'Makits | Everyday tools in your browser',
  pageDescription:
    'Simple tools for texts, data, passwords, colors and files. They work in your browser, and nothing is uploaded to a server.',
  heading: 'What do you need to do today?',
  intro: 'Simple everyday tools, right in your browser.',
  action: 'See the tools',
  tools: 'Tools',
  filterLabel: 'Filter by type',
  all: 'All',
  searchLabel: 'Search tools',
  search: 'Search',
  count: (count) => plural('en', count, 'tool', 'tools'),
  noResults: (query, category) => `We found nothing for “${query}”${category ? ` in ${category}` : ''}.`,
  showAll: 'See all the tools',
  haveFile: 'Already have a file?',
  openFile: 'Open it',
  openFileEnd: 'and we will take you to its tool.',
  cannotOpen: 'For now you can open one or more PDFs, or a single text file (.txt or .md).',
  drop: 'Drop the file to open it',
  opening: 'Opening the tool',
  whatToDo: 'What do you want to do with your PDF?',
};

export const texts: Localized<typeof es> = { es, en };
