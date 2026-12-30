import { describe, expect, it } from 'vitest';
import { buildCity } from './city';
import { encodeQr, multiply } from './encoder';
import { MARGIN, toSvg, wifiText } from './processor';
import { between, reach, SIDE, TOP } from './scene';

/** Comprobado con un lector de códigos QR independiente (jsQR), que lee «https://makits.netlify.app/». */
const KNOWN = `
#######.####.##..##...#######
#.....#.....#....##.#.#.....#
#.###.#...#..#..#..##.#.###.#
#.###.#..#..#....#.#..#.###.#
#.###.#.#..##.#.#####.#.###.#
#.....#.#.#.###..#..#.#.....#
#######.#.#.#.#.#.#.#.#######
.........#....#####..........
.#######...##...#......##...#
.#...#..#.######.###.##.##..#
##.#.#####.#.#..#.#..####....
.##.......#..#.##....##..#.#.
###...#####.##..##...#.#..###
##.#.#.#.#..###.#..####.##..#
.#.#####.##..#.##.#.#.##.....
.#...#.##....###....###.##...
.#.#..#######.##..###..#.##..
##...#.#.....####..##########
#.##.##.#.#.##........#......
#.####.#.##.##..#.#...####..#
#.##.##.###......#..#####.###
........#.##.#..##..#...##.##
#######.####.###.#.##.#.#....
#.....#.#.#..#..#####...##.##
#.###.#.#.#####.#...#######.#
#.###.#.#####..#..####.#..#..
#.###.#.#.###.############.#.
#.....#.##.##.##...###..##.#.
#######...#.##.#.###....#.#..`;

const drawn = (text: string) => encodeQr(text)!.map((row) => row.map((dark) => (dark ? '#' : '.')).join('')).join('\n');

describe('encodeQr', () => {
  it('crea un código que un lector entiende', () => expect(drawn('https://makits.netlify.app/')).toBe(KNOWN.trim()));

  it('crece con el texto, hasta el límite de la norma', () => {
    expect(encodeQr('a')).toHaveLength(21);
    expect(encodeQr('x'.repeat(100))!.length).toBeGreaterThan(30);
    expect(encodeQr('x'.repeat(2331))).toHaveLength(177);
    expect(encodeQr('x'.repeat(2332))).toBeNull();
  });

  it('las tildes y los emojis ocupan lo que ocupan en UTF-8', () => expect(encodeQr('ñ'.repeat(1166))).toBeNull());

  it('multiplica en su campo de 256 elementos', () => {
    expect(multiply(2, 0x80)).toBe(0x1d);
    expect(multiply(7, 1)).toBe(7);
    expect(multiply(0, 99)).toBe(0);
  });
});

describe('wifiText', () => {
  it('escribe la red como la entienden los celulares', () => {
    expect(wifiText({ name: 'Casa', password: 'clave123' })).toBe('WIFI:T:WPA;S:Casa;P:clave123;;');
    expect(wifiText({ name: 'Café', password: '' })).toBe('WIFI:T:nopass;S:Café;;');
    expect(wifiText({ name: 'a;b', password: 'c:d\\"' })).toBe('WIFI:T:WPA;S:a\\;b;P:c\\:d\\\\\\";;');
    expect(wifiText({ name: '', password: 'x' })).toBe('');
  });
});

describe('buildCity', () => {
  const light = ([red, green, blue]: number[]) => 0.3 * red! + 0.59 * green! + 0.11 * blue!;

  it('vista desde arriba es el código, con su margen claro', () => {
    for (const text of ['hola', 'x'.repeat(400)]) {
      const matrix = encodeQr(text)!;
      const { boxes, half } = buildCity(matrix);
      expect(half * 2).toBe(matrix.length + MARGIN * 2);
      for (let y = -MARGIN; y < matrix.length + MARGIN; y++) {
        for (let x = -MARGIN; x < matrix.length + MARGIN; x++) {
          const [left, top] = [x + MARGIN + 0.5 - half, y + MARGIN + 0.5 - half];
          const above = boxes.filter((box) => Math.abs(box.x - left) < box.width / 2 && Math.abs(box.z - top) < box.depth / 2);
          const highest = above.reduce((best, box) => (box.y + box.height > best.y + best.height ? box : best));
          if (matrix[y]?.[x]) expect(light(highest.roof)).toBeLessThan(0.3);
          else expect(light(highest.roof)).toBeGreaterThan(0.9);
        }
      }
    }
  });

  it('ningún edificio se sale de sus cuadritos', () => {
    const matrix = encodeQr('https://makits.netlify.app/')!;
    const covered = buildCity(matrix).boxes.filter((box) => box.y === 0).reduce((sum, box) => sum + box.width * box.depth, 0);
    expect(covered).toBe(matrix.flat().filter(Boolean).length);
  });

  it('los adornos nunca pisan un edificio ni se salen del suelo', () => {
    const matrix = encodeQr('https://makits.pages.dev')!;
    const { extras, half } = buildCity(matrix);
    const middle = matrix.length / 2;
    for (const { x, y, z, width, depth } of extras) {
      expect(Math.max(Math.abs(x) + width / 2, Math.abs(z) + depth / 2)).toBeLessThanOrEqual(half);
      // Lo del suelo, dentro del código, solo va en cuadritos claros.
      if (y === 0) expect(matrix[Math.floor(z + middle)]?.[Math.floor(x + middle)]).toBeFalsy();
    }
  });

  it('es siempre igual para el mismo código', () => expect(buildCity(encodeQr('hola')!)).toEqual(buildCity(encodeQr('hola')!)));

  it('desde arriba llena la imagen, y al girarla no cambia de tamaño', () => {
    const city = buildCity(encodeQr('hola')!);
    expect(reach(city, TOP)).toBeCloseTo(city.half);
    expect(reach(city, { ...SIDE, turn: 100 })).toBe(reach(city, SIDE));
  });
});

it('la cámara va de un sitio a otro sin pasarse', () => {
  expect(between(SIDE, TOP, 0)).toEqual(SIDE);
  expect(between(SIDE, TOP, 1)).toEqual(TOP);
  expect(between(SIDE, TOP, 0.5).tilt).toBeCloseTo((SIDE.tilt + TOP.tilt) / 2);
});

it('el SVG lleva fondo blanco y margen', () => {
  const svg = toSvg([[true]]);
  expect(svg).toContain('viewBox="-4 -4 9 9"');
  expect(svg).toContain('M0 0h1v1h-1z');
});
