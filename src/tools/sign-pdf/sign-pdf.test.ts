import { describe, expect, it } from 'vitest';
import { boundsOf, inkBounds, keepInk, keepInside, placeText, resize } from './processor';

describe('keepInside', () => {
  it('no deja que la firma se salga de la página', () => {
    expect(keepInside({ left: 0.9, top: -1, width: 0.4 }, 0.5, 1)).toEqual({ left: 0.6, top: 0, width: 0.4 });
    const bottom = keepInside({ left: 0, top: 5, width: 0.4 }, 0.5, 1);
    expect(bottom.top).toBeCloseTo(0.8);
  });
  it('encoge una firma más alta que la página', () => {
    const tall = keepInside({ left: 0, top: 0, width: 0.7 }, 4, 1);
    expect(tall).toEqual({ left: 0, top: 0, width: 0.25 });
  });
});

it('un texto conserva su letra al crecer, y no se sale de la página', () => {
  const [short, long] = [0.5, 0.1].map((ratio) => placeText({ left: 0.2, top: 0.5 }, 0.03, ratio, 1.4));
  expect(short).toEqual({ left: 0.2, top: 0.5, width: 0.06 });
  expect(long!.width).toBeCloseTo(0.3);
  expect(placeText({ left: 0.9, top: 0.5 }, 0.03, 0.1, 1.4).left).toBeCloseTo(0.7);
  // Si no cabe a lo ancho, se encoge entero.
  expect(placeText({ left: 0.2, top: 0.5 }, 0.03, 0.02, 1.4)).toEqual({ left: 0, top: 0.5, width: 1 });
});

it('al cambiar el tamaño, el centro no se mueve', () => {
  const place = resize({ left: 0.4, top: 0.4, width: 0.2 }, 0.4, 0.5, 1);
  expect(place.left).toBeCloseTo(0.3);
  expect(place.top).toBeCloseTo(0.35);
  expect(place.width).toBe(0.4);
});

it('encuentra el rectángulo de lo dibujado', () => {
  expect(boundsOf([])).toBeNull();
  expect(boundsOf([[0.5, 0.25], [0.25, 0.75]])).toEqual({ left: 0.25, top: 0.25, width: 0.25, height: 0.5 });
});

describe('keepInk', () => {
  /** Diez píxeles de papel, un poco amarillento, y uno de tinta en medio. */
  const photo = () => {
    const data = new Uint8ClampedArray(11 * 4);
    for (let i = 0; i < 11; i++) data.set(i === 5 ? [20, 30, 120, 255] : [225 - i, 220 - i, 200, 255], i * 4);
    return data;
  };
  it('deja la tinta y vuelve transparente el papel', () => {
    const data = photo();
    keepInk(data);
    expect([...data].filter((_, i) => i % 4 === 3)).toEqual([0, 0, 0, 0, 0, 255, 0, 0, 0, 0, 0]);
    expect(inkBounds(data, 11)).toEqual({ left: 5, top: 0, width: 1, height: 1 });
  });
  it('no toca una firma que ya era transparente', () => {
    const data = photo();
    data[3] = 0;
    const before = [...data];
    keepInk(data);
    expect([...data]).toEqual(before);
  });
  it('en una hoja en blanco no hay firma', () => {
    const data = new Uint8ClampedArray(40).fill(255);
    keepInk(data);
    expect(inkBounds(data, 5)).toBeNull();
  });
});
