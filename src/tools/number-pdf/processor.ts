export const styles = ['plain', 'total', 'words'] as const;
export type Style = (typeof styles)[number];

export const orders = ['up', 'down'] as const;
export type Order = (typeof orders)[number];

/** Con más cifras, el número ya no parece de página. */
export const MAX_NUMBER = 9999;

/** Lo escrito en un campo, si es un número entero entre esos dos. Null si no. */
export function parseWhole(text: string, min: number, max: number): number | null {
  const value = Number(text);
  return text.trim() && Number.isInteger(value) && value >= min && value <= max ? value : null;
}

export interface Numbering {
  /** El número de cada página. Null en las que quedan sin él. */
  numbers: (number | null)[];
  first: number;
  last: number;
  highest: number;
}

/** Numera desde la página `from`, que se cuenta desde 1, sumando o restando uno en cada página. */
export function numberPages(pages: number, from: number, first: number, order: Order): Numbering {
  const step = order === 'up' ? 1 : -1;
  const numbers = Array.from({ length: pages }, (_, index) => (index + 1 < from ? null : first + step * (index + 1 - from)));
  const last = first + step * (pages - from);
  return { numbers, first, last, highest: Math.max(first, last) };
}

/** El primer número si no se elige otro. Al revés, el que hace que la última página lleve el 1. */
export const usualFirst = (pages: number, from: number, order: Order) => (order === 'up' ? 1 : pages - from + 1);

/** Al revés no se puede empezar tan abajo que se acaben los números antes que las páginas. */
export const lowestFirst = (pages: number, from: number, order: Order) => (order === 'up' ? 0 : pages - from);
