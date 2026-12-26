import { describe, expect, it } from 'vitest';
import { colorOf, flight, labelFor, landing, readOptions, slice, without } from './processor';

it('lee una opción por línea, sin espacios de más ni líneas vacías', () => {
  expect(readOptions(' Ana \r\n\n  \nLuis\nAna')).toEqual(['Ana', 'Luis', 'Ana']);
  expect(readOptions(' \n ')).toEqual([]);
});

it('quita las que ya salieron, y una repetida solo pierde las veces que salió', () => {
  expect(without(['Ana', 'Luis', 'Ana'], ['Ana'])).toEqual(['Luis', 'Ana']);
  expect(without(['Ana', 'Luis', 'Ana'], ['Ana', 'Ana', 'Otra'])).toEqual(['Luis']);
});

it('dos opciones vecinas nunca tienen el mismo color', () => {
  for (let count = 2; count <= 100; count++) {
    const colors = Array.from({ length: count }, (_, index) => colorOf(index, count));
    colors.forEach((color, index) => expect(color, `${index} de ${count}`).not.toBe(colors[(index + 1) % count]));
  }
});

describe('landing', () => {
  /** La opción que queda bajo la flecha con la ruleta girada. */
  const under = (angle: number, count: number) => Math.round((((-angle % 360) + 360) % 360) / (360 / count)) % count;

  it('la flecha señala la opción elegida, venga de donde venga', () => {
    for (const count of [1, 2, 3, 7, 40, 100])
      for (let index = 0; index < count; index++)
        for (const from of [0, 123.4, 5000])
          for (const offset of [-0.4, 0, 0.4]) expect(under(landing(from, index, count, offset, 5), count)).toBe(index);
  });

  it('siempre gira hacia el mismo lado y da las vueltas pedidas', () => {
    for (const from of [0, 77, 1999]) {
      const turned = landing(from, 2, 5, 0.3, 5) - from;
      expect(turned).toBeGreaterThanOrEqual(5 * 360);
      expect(turned).toBeLessThan(6 * 360);
    }
  });
});

it('con una sola opción la ruleta es un círculo entero', () => {
  expect(slice(0, 1).match(/A/g)).toHaveLength(2);
  expect(slice(0, 4)).toMatch(/^M0 0L-70\.71 -70\.71A.* 70\.71 -70\.71Z$/);
});

it('un nombre largo se recorta y, si hay demasiadas opciones, no se escribe ninguno', () => {
  expect(labelFor('Pizza', 6)).toEqual({ text: 'Pizza', size: 10 });
  expect(labelFor('Una opción larguísima que no cabe', 6)).toEqual({ text: 'Una opción larguí…', size: 6.7 });
  expect(labelFor('Pizza', 40)!.size).toBe(5.3);
  expect(labelFor('Pizza', 41)).toBeNull();
});

it('cada papelito sale del centro, sube y termina cayendo, sin alejarse más de lo que da la pantalla', () => {
  for (const value of [0, 0.5, 1]) {
    const path = flight(() => value, 400, 800);
    expect(path[0]).toMatchObject({ x: expect.closeTo(0), y: expect.closeTo(0) });
    expect(Math.min(...path.map(({ y }) => y))).toBeLessThan(-20);
    expect(path.at(-1)!.y).toBeGreaterThan(500);
    for (const { x } of path) expect(Math.abs(x)).toBeLessThan(221);
  }
});
