import { describe, expect, it } from 'vitest';
import { formatColor, formats, type Rgb } from '../../shared/color';
import { contrast, parseColor } from './processor';

const known: [string, string, string][] = [
  ['#c9b3f7', 'rgb(201, 179, 247)', 'hsl(259, 81%, 84%)'],
  ['#ff0000', 'rgb(255, 0, 0)', 'hsl(0, 100%, 50%)'],
  ['#008000', 'rgb(0, 128, 0)', 'hsl(120, 100%, 25%)'],
  ['#ff00aa', 'rgb(255, 0, 170)', 'hsl(320, 100%, 50%)'],
  ['#808080', 'rgb(128, 128, 128)', 'hsl(0, 0%, 50%)'],
  ['#000000', 'rgb(0, 0, 0)', 'hsl(0, 0%, 0%)'],
  ['#ffffff', 'rgb(255, 255, 255)', 'hsl(0, 0%, 100%)'],
];

it.each(known)('convierte %s', (...codes) => {
  expect(formats.map((format) => formatColor(parseColor(codes[0])!, format))).toEqual(codes);
  expect(formatColor(parseColor(codes[1])!, 'HEX')).toBe(codes[0]);
});

it('leer un HSL y volver a escribirlo da casi el mismo color', () => {
  // HSL redondeado tiene menos valores que RGB: cada canal puede variar un poco.
  for (let r = 0; r < 256; r += 15)
    for (let g = 0; g < 256; g += 15)
      for (let b = 0; b < 256; b += 15) {
        const back = parseColor(formatColor([r, g, b], 'HSL'))!;
        expect(Math.max(...back.map((value, i) => Math.abs(value - [r, g, b][i]!)))).toBeLessThanOrEqual(4);
      }
});

describe('parseColor', () => {
  const lilac: Rgb = [201, 179, 247];
  it.each(['c9b3f7', ' #C9B3F7 ', 'RGB(201,179,247)', 'rgb(201 179 247)', '201, 179, 247'])('acepta %s', (text) =>
    expect(parseColor(text)).toEqual(lilac));
  it('acepta las formas cortas', () => {
    expect(parseColor('#fff')).toEqual([255, 255, 255]);
    expect(parseColor('hsl(120deg 100% 25%)')).toEqual([0, 128, 0]);
  });
  it.each(['', '#ff', '#ggg', 'rgb(256, 0, 0)', 'hsl(120, 101%, 0%)', 'lila', '1, 2'])('rechaza «%s»', (text) =>
    expect(parseColor(text)).toBeNull());
});

describe('contraste', () => {
  const between = (a: string, b: string) => contrast(parseColor(a)!, parseColor(b)!);
  it('va de 1 a 21, sin importar el orden', () => {
    expect(between('#000', '#fff')).toBeCloseTo(21, 5);
    expect(between('#fff', '#000')).toBeCloseTo(21, 5);
    expect(between('#c9b3f7', '#c9b3f7')).toBe(1);
  });
  it('da los valores conocidos de WCAG', () => {
    // El gris más claro que cumple AA sobre blanco es #767676; #777777 se queda justo debajo.
    expect(between('#767676', '#fff')).toBeCloseTo(4.54, 2);
    expect(between('#777777', '#fff')).toBeCloseTo(4.48, 2);
    expect(between('#ff0000', '#fff')).toBeCloseTo(4, 2);
  });
});
