import { describe, expect, it } from 'vitest';
import { encodeQr, multiply } from './encoder';
import { buildMaki } from './maki';
import { toSvg, wifiText } from './processor';
import { between, SIDE, TOP } from './scene';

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

describe('buildMaki', () => {
  const light = ([red, green, blue]: number[]) => 0.3 * red! + 0.59 * green! + 0.11 * blue!;

  it('visto desde arriba es el código, con su margen claro', () => {
    for (const text of ['hola', 'x'.repeat(400)]) {
      const matrix = encodeQr(text)!;
      const { boxes } = buildMaki(matrix);
      const top = new Map<string, (typeof boxes)[number]>();
      for (const box of boxes) {
        const key = `${box.x},${box.z}`;
        const current = top.get(key);
        // La cara va pegada por delante de la pared: no tapa nada desde arriba.
        if (box.depth === 1 && (!current || box.y + box.height > current.y + current.height)) top.set(key, box);
      }
      const offset = (matrix.length - 1) / 2;
      for (let y = -4; y < matrix.length + 4; y++) {
        for (let x = -4; x < matrix.length + 4; x++) {
          const color = light(top.get(`${x - offset},${y - offset}`)!.color);
          const corner = (x < 0 || x >= matrix.length) && (y < 0 || y >= matrix.length);
          if (matrix[y]?.[x]) expect(color).toBeLessThan(0.45);
          else if (!corner) expect(color).toBeGreaterThan(0.9);
        }
      }
    }
  });

  it('es siempre igual para el mismo código', () => expect(buildMaki(encodeQr('hola')!)).toEqual(buildMaki(encodeQr('hola')!)));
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
