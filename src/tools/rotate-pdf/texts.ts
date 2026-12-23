import type { Localized } from '../../shared/i18n';

const es = {
  help: 'Toca una página para girarla, o gíralas todas a la vez.',
  all: 'Girar todas',
  turn: (page: number) => `Girar la página ${page}`,
  turned: (page: number, degrees: number) => `Página ${page} girada ${degrees} grados`,
  reset: 'Restablecer',
  save: 'Descargar PDF',
  done: 'PDF listo',
  unchanged: 'Gira una página para descargar el PDF nuevo.',
  suffix: 'girado',
};

const en: typeof es = {
  help: 'Tap a page to turn it, or turn them all at once.',
  all: 'Turn all',
  turn: (page) => `Turn page ${page}`,
  turned: (page, degrees) => `Page ${page} turned ${degrees} degrees`,
  reset: 'Reset',
  save: 'Download PDF',
  done: 'PDF ready',
  unchanged: 'Turn a page to download the new PDF.',
  suffix: 'rotated',
};

const pt: typeof es = {
  help: 'Toque em uma página para girá-la, ou gire todas de uma vez.',
  all: 'Girar todas',
  turn: (page) => `Girar a página ${page}`,
  turned: (page, degrees) => `Página ${page} girada ${degrees} graus`,
  reset: 'Restaurar',
  save: 'Baixar PDF',
  done: 'PDF pronto',
  unchanged: 'Gire uma página para baixar o novo PDF.',
  suffix: 'girado',
};

const fr: typeof es = {
  help: 'Touchez une page pour la pivoter, ou pivotez-les toutes à la fois.',
  all: 'Tout pivoter',
  turn: (page) => `Pivoter la page ${page}`,
  turned: (page, degrees) => `Page ${page} pivotée de ${degrees} degrés`,
  reset: 'Rétablir',
  save: 'Télécharger le PDF',
  done: 'PDF prêt',
  unchanged: 'Pivotez une page pour télécharger le nouveau PDF.',
  suffix: 'pivote',
};

const de: typeof es = {
  help: 'Tippe auf eine Seite, um sie zu drehen, oder drehe alle auf einmal.',
  all: 'Alle drehen',
  turn: (page) => `Seite ${page} drehen`,
  turned: (page, degrees) => `Seite ${page} um ${degrees} Grad gedreht`,
  reset: 'Zurücksetzen',
  save: 'PDF herunterladen',
  done: 'PDF fertig',
  unchanged: 'Drehe eine Seite, um das neue PDF herunterzuladen.',
  suffix: 'gedreht',
};

const it: typeof es = {
  help: 'Tocca una pagina per ruotarla, o ruotale tutte insieme.',
  all: 'Ruota tutte',
  turn: (page) => `Ruota la pagina ${page}`,
  turned: (page, degrees) => `Pagina ${page} ruotata di ${degrees} gradi`,
  reset: 'Ripristina',
  save: 'Scarica PDF',
  done: 'PDF pronto',
  unchanged: 'Ruota una pagina per scaricare il nuovo PDF.',
  suffix: 'ruotato',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
