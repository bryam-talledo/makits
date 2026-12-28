import { expect, it } from 'vitest';
import { between, longestSide, MIN, moveTo, outputOf, resizeTo, toPixels } from './processor';

it('arrastrar en cualquier dirección da el mismo recuadro, sin salirse de la foto', () => {
  expect(between(0.75, 0.5, 0.25, 0.25)).toEqual({ left: 0.25, top: 0.25, width: 0.5, height: 0.25 });
  expect(between(-1, -1, 2, 2)).toEqual({ left: 0, top: 0, width: 1, height: 1 });
});

it('al moverlo o cambiar su tamaño, sigue dentro de la foto y no desaparece', () => {
  const box = { left: 0.5, top: 0.5, width: 0.25, height: 0.25 };
  expect(moveTo(box, 2, -1)).toEqual({ ...box, left: 0.75, top: 0 });
  expect(resizeTo(box, 2, 0)).toEqual({ ...box, width: 0.5, height: MIN });
});

it('tapa los píxeles enteros que toca, para no dejar una franja a la vista', () => {
  expect(toPixels({ left: 0.105, top: 0.2, width: 0.2, height: 0.1 }, 100, 100)).toEqual({ x: 10, y: 20, width: 21, height: 10 });
});

it('solo reduce las fotos que un teléfono no podría guardar', () => {
  expect(longestSide(4000, 3000)).toBe(4000);
  const longest = longestSide(8000, 6000);
  expect(longest * longest * 0.75).toBeLessThanOrEqual(16_000_000);
});

it('una foto sale en JPG y una captura en PNG', () => {
  expect(outputOf('image/jpeg').extension).toBe('jpg');
  expect(outputOf('image/heic').extension).toBe('jpg');
  expect(outputOf('image/png').extension).toBe('png');
  expect(outputOf('image/webp').extension).toBe('png');
});
