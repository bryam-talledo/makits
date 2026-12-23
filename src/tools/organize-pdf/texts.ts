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

const pt: typeof es = {
  helpMouse: 'Arraste as páginas, use as setas ou escreva a posição que quiser.',
  helpTouch: 'Use as setas ou escreva a posição que quiser.',
  position: (page) => `Posição da página ${page}`,
  back: (page) => `Mover a página ${page} para trás`,
  forward: (page) => `Mover a página ${page} para a frente`,
  remove: (page) => `Remover a página ${page}`,
  moved: (page, position, total) => `Página ${page}, posição ${position} de ${total}`,
  removed: (page) => `Página ${page} removida`,
  reset: 'Restaurar',
  save: 'Baixar PDF',
  done: 'PDF pronto',
  empty: 'Você removeu todas as páginas. Toque em “Restaurar” para recuperá-las.',
  unchanged: 'Mova ou remova uma página para baixar o novo PDF.',
  suffix: 'organizado',
};

const fr: typeof es = {
  helpMouse: 'Glissez les pages, utilisez les flèches ou saisissez la position voulue.',
  helpTouch: 'Utilisez les flèches ou saisissez la position voulue.',
  position: (page) => `Position de la page ${page}`,
  back: (page) => `Reculer la page ${page}`,
  forward: (page) => `Avancer la page ${page}`,
  remove: (page) => `Retirer la page ${page}`,
  moved: (page, position, total) => `Page ${page}, position ${position} sur ${total}`,
  removed: (page) => `Page ${page} retirée`,
  reset: 'Rétablir',
  save: 'Télécharger le PDF',
  done: 'PDF prêt',
  empty: 'Vous avez retiré toutes les pages. Touchez « Rétablir » pour les récupérer.',
  unchanged: 'Déplacez ou retirez une page pour télécharger le nouveau PDF.',
  suffix: 'organise',
};

const de: typeof es = {
  helpMouse: 'Zieh die Seiten, nutze die Pfeile oder gib die gewünschte Position ein.',
  helpTouch: 'Nutze die Pfeile oder gib die gewünschte Position ein.',
  position: (page) => `Position von Seite ${page}`,
  back: (page) => `Seite ${page} nach vorn verschieben`,
  forward: (page) => `Seite ${page} nach hinten verschieben`,
  remove: (page) => `Seite ${page} entfernen`,
  moved: (page, position, total) => `Seite ${page}, Position ${position} von ${total}`,
  removed: (page) => `Seite ${page} entfernt`,
  reset: 'Zurücksetzen',
  save: 'PDF herunterladen',
  done: 'PDF fertig',
  empty: 'Du hast alle Seiten entfernt. Tippe auf „Zurücksetzen“, um sie zurückzuholen.',
  unchanged: 'Verschiebe oder entferne eine Seite, um das neue PDF herunterzuladen.',
  suffix: 'geordnet',
};

const it: typeof es = {
  helpMouse: 'Trascina le pagine, usa le frecce o scrivi la posizione che vuoi.',
  helpTouch: 'Usa le frecce o scrivi la posizione che vuoi.',
  position: (page) => `Posizione della pagina ${page}`,
  back: (page) => `Sposta indietro la pagina ${page}`,
  forward: (page) => `Sposta avanti la pagina ${page}`,
  remove: (page) => `Togli la pagina ${page}`,
  moved: (page, position, total) => `Pagina ${page}, posizione ${position} di ${total}`,
  removed: (page) => `Pagina ${page} tolta`,
  reset: 'Ripristina',
  save: 'Scarica PDF',
  done: 'PDF pronto',
  empty: 'Hai tolto tutte le pagine. Tocca «Ripristina» per recuperarle.',
  unchanged: 'Sposta o togli una pagina per scaricare il nuovo PDF.',
  suffix: 'riordinato',
};

export const texts: Localized<typeof es> = { es, en, pt, fr, de, it };
