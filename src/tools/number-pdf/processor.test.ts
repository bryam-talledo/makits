import { describe, expect, it } from 'vitest';
import { lowestFirst, numberPages, parseWhole, usualFirst } from './processor';

describe('numberPages', () => {
  it('numera todas las páginas', () =>
    expect(numberPages(3, 1, 1, 'up')).toEqual({ numbers: [1, 2, 3], first: 1, last: 3, highest: 3 }));
  it('deja sin número las anteriores a la elegida', () =>
    expect(numberPages(4, 3, 1, 'up')).toEqual({ numbers: [null, null, 1, 2], first: 1, last: 2, highest: 2 }));
  it('puede empezar en otro número, hacia arriba o hacia abajo', () => {
    expect(numberPages(3, 2, 10, 'up').numbers).toEqual([null, 10, 11]);
    expect(numberPages(4, 2, 50, 'down')).toEqual({ numbers: [null, 50, 49, 48], first: 50, last: 48, highest: 50 });
  });
  it('al revés, sin elegir otro, la última página lleva el 1', () => {
    expect(numberPages(3, 1, usualFirst(3, 1, 'down'), 'down').numbers).toEqual([3, 2, 1]);
    expect(numberPages(4, 3, usualFirst(4, 3, 'down'), 'down').numbers).toEqual([null, null, 2, 1]);
  });
  it('al revés nunca baja de 0', () => expect(numberPages(4, 2, lowestFirst(4, 2, 'down'), 'down').last).toBe(0));
});

it('parseWhole solo acepta enteros dentro de los límites', () => {
  expect(['1', ' 8 ', '0', '9', '1.5', '', ' ', 'dos'].map((text) => parseWhole(text, 1, 8))).toEqual([1, 8, null, null, null, null, null, null]);
});
