import { describe, expect, it } from 'vitest';
import { angleWithout, colorOf, colorsFor, flight, labelFor, landing, pegs, pleats, readOptions, remaining, removalAt, slice, spinFrames, without } from './processor';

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

it('hay un tope entre cada porción, salvo que se amontonen', () => {
  expect(pegs(6)).toHaveLength(6);
  expect(pegs(1)).toEqual([]);
  expect(pegs(41)).toEqual([]);
});

it('el giro toma impulso, termina donde eligió el azar y la flecha nunca señala a otra al asentarse', () => {
  const under = (angle: number, count: number) => Math.round((((-angle % 360) + 360) % 360) / (360 / count)) % count;
  for (const count of [2, 6, 40, 100])
    for (const offset of [-0.35, 0, 0.35]) {
      const to = landing(10, 1, count, offset, 5);
      const frames = spinFrames(10, to, count);
      expect(frames[0]!.wheel).toBeCloseTo(10);
      expect(Math.min(...frames.map(({ wheel }) => wheel))).toBeLessThan(0);
      expect(frames.at(-1)).toEqual({ wheel: to, pointer: 0 });
      // En el último segundo ya no sale de la porción ganadora.
      for (const { wheel } of frames.slice(-60)) expect(under(wheel, count)).toBe(1);
      for (const { pointer } of frames) expect(Math.abs(pointer)).toBeLessThanOrEqual(32);
    }
});

it('la flecha solo se dobla si hay topes', () => {
  expect(spinFrames(0, 1800, 6).some(({ pointer }) => pointer < -5)).toBe(true);
  expect(spinFrames(0, 1800, 100).every(({ pointer }) => pointer === 0)).toBe(true);
});

it('cada papelito sale de su esquina hacia el centro, sube y termina cayendo, sin salirse de la pantalla', () => {
  for (const value of [0, 0.5, 0.999])
    for (const toward of [1, -1] as const) {
      const path = flight(() => value, 400, 800, toward);
      expect(path[0]).toMatchObject({ x: expect.closeTo(0), y: expect.closeTo(0) });
      const highest = Math.min(...path.map(({ y }) => y));
      expect(highest).toBeLessThan(-300);
      expect(path.at(-1)!.y).toBeGreaterThan(highest + 300);
      for (const { x } of path) {
        expect(x * toward).toBeGreaterThan(-20);
        expect(x * toward).toBeLessThan(400);
      }
    }
});

it('dice en qué lugar de la lista está cada una de las que quedan', () => {
  expect(remaining(['Ana', 'Luis', 'Ana', 'Rosa'], ['Ana', 'Rosa'])).toEqual([1, 2]);
});

it('al quitar opciones, cada una conserva su color y nunca quedan dos vecinas iguales', () => {
  expect(colorsFor([0, 1, 3, 4], 6)).toEqual([0, 1, 3, 4]);
  for (let total = 2; total <= 20; total++)
    for (let gone = 0; gone < total; gone++) {
      const places = Array.from({ length: total }, (_, index) => index).filter((index) => index !== gone && index % 7 !== 3);
      const colors = colorsFor(places, total);
      if (colors.length > 1) colors.forEach((color, index) => expect(color, `${places} de ${total}`).not.toBe(colors[(index + 1) % colors.length]));
    }
});

it('las vecinas cierran el círculo a la vez que aplastan la porción, sin tirones', () => {
  const half = removalAt(0.5, 2, 6).sectors;
  expect(half[2]!.sweep).toBeCloseTo(30);
  expect(half[0]!.sweep).toBeCloseTo(66);
  expect(half.reduce((total, { sweep }) => total + sweep, 0)).toBeCloseTo(360);
  // Sale y llega despacio.
  expect(removalAt(0.05, 2, 6).fold).toBeLessThan(0.01);
  expect(removalAt(0.95, 2, 6).fold).toBeGreaterThan(0.99);
  const closed = removalAt(1, 2, 6).sectors;
  expect(closed[2]!.sweep).toBeCloseTo(0);
  for (const [index, { sweep }] of closed.entries()) if (index !== 2) expect(sweep).toBeCloseTo(72);
});

it('la ruleta sin la quitada se dibuja justo donde terminó de cerrarse', () => {
  for (const count of [2, 5, 6, 40, 100])
    for (const gone of [0, 1, count - 1]) {
      const left = removalAt(1, gone, count).sectors.filter((_, index) => index !== gone);
      const step = 360 / (count - 1);
      const shift = angleWithout(0, gone, count);
      left.forEach(({ from }, index) => {
        const apart = from - ((index - 0.5) * step + shift);
        expect(Math.cos((apart * Math.PI) / 180)).toBeCloseTo(1);
      });
    }
});

it('el acordeón ocupa justo el hueco y su zigzag se hunde al apretarlo', () => {
  expect(pleats(0, 60, 0)).toHaveLength(8);
  // Sin apretar, todas las puntas llegan al borde; apretado, se alternan.
  expect(pleats(0, 60, 0)[0]).toBe('M0 0L0.00 -100.00L13.05 -99.14Z');
  expect(pleats(0, 30, 1)[0]).toBe('M0 0L0.00 -100.00L4.97 -75.84Z');
});
