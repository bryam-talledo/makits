/** «Canción» pasa a «Cancion»: para buscar sin tildes o para nombres que no las admiten. */
export const withoutAccents = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '');
