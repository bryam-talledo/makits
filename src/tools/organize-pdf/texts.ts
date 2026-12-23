import type { Localized } from '../../shared/i18n';

const es = {
  helpMouse: 'Arrastra las páginas, usa las flechas o escribe la posición que quieras.',
  helpTouch: 'Usa las flechas o escribe la posición que quieras.',
  position: (page: number) => `Posición de la página ${page}`,
  back: (page: number) => `Mover la página ${page} hacia atrás`,
  forward: (page: number) => `Mover la página ${page} hacia adelante`,
  remove: (page: number) => `Quitar la página ${page}`,
  moved: (page: number, position: number, total: number) => `Página ${page}, posición ${position} de ${total}`,
  removed: (page: number) => `Página ${page} quitada`,
  reset: 'Restablecer',
  save: 'Descargar PDF',
  done: 'PDF listo',
  empty: 'Quitaste todas las páginas. Toca «Restablecer» para recuperarlas.',
  unchanged: 'Mueve o quita una página para descargar el PDF nuevo.',
  suffix: 'ordenado',
};

const en: typeof es = {
  helpMouse: 'Drag the pages, use the arrows or type the position you want.',
  helpTouch: 'Use the arrows or type the position you want.',
  position: (page) => `Position of page ${page}`,
  back: (page) => `Move page ${page} back`,
  forward: (page) => `Move page ${page} forward`,
  remove: (page) => `Remove page ${page}`,
  moved: (page, position, total) => `Page ${page}, position ${position} of ${total}`,
  removed: (page) => `Page ${page} removed`,
  reset: 'Reset',
  save: 'Download PDF',
  done: 'PDF ready',
  empty: 'You removed every page. Tap “Reset” to get them back.',
  unchanged: 'Move or remove a page to download the new PDF.',
  suffix: 'organized',
};

export const texts: Localized<typeof es> = { es, en };
