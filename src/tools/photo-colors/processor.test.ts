import { expect, it } from 'vitest';
import { toHex, type Rgb } from '../../shared/color';
import { findColors } from './processor';

const image = (...parts: [color: Rgb, count: number, alpha?: number][]) =>
  new Uint8ClampedArray(parts.flatMap(([color, count, alpha = 255]) => Array.from({ length: count }, () => [...color, alpha]).flat()));

const hexes = (pixels: Uint8ClampedArray) => findColors(pixels).map(({ rgb }) => toHex(rgb));

it('devuelve los colores exactos de una imagen plana, del que más ocupa al que menos', () => {
  const colors = findColors(image([[201, 179, 247], 300], [[0, 0, 0], 600], [[255, 107, 74], 100]));
  expect(colors.map(({ rgb }) => toHex(rgb))).toEqual(['#000000', '#c9b3f7', '#ff6b4a']);
  expect(colors.map(({ share }) => share)).toEqual([0.6, 0.3, 0.1]);
});

it('junta los tonos casi iguales en uno', () =>
  expect(hexes(image([[200, 30, 30], 500], [[205, 33, 28], 300], [[20, 60, 200], 200]))).toEqual(['#c81e1e', '#143cc8']));

it('encuentra un detalle pequeño entre muchos tonos parecidos', () => {
  const greens = Array.from({ length: 100 }, (_, i): [Rgb, number] => [[30 + i, 90 + i, 40 + (i % 50)], 100]);
  expect(hexes(image(...greens, [[230, 20, 40], 60]))).toContain('#e61428');
});

it('no cuenta lo transparente ni el ruido', () => {
  expect(hexes(image([[255, 0, 0], 500, 0], [[0, 0, 255], 1000], [[255, 255, 0], 1]))).toEqual(['#0000ff']);
  expect(findColors(image([[255, 0, 0], 10, 0]))).toEqual([]);
});

it('da ocho colores como máximo', () => {
  const many = Array.from({ length: 27 }, (_, i): [Rgb, number] => [
    [(i % 3) * 127, (Math.floor(i / 3) % 3) * 127, Math.floor(i / 9) * 127],
    50,
  ]);
  expect(findColors(image(...many))).toHaveLength(8);
});
