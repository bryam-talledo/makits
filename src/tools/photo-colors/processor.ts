import type { Rgb } from '../../shared/color';

export interface FoundColor {
  rgb: Rgb;
  /** Qué parte de la imagen ocupa, de 0 a 1. */
  share: number;
}

const MAX_COLORS = 8;
/** Dos colores más cercanos que esto se ven casi iguales: salen como uno. */
const SAME = 0.07;
/** Lo que ocupa menos suele ser ruido o el borde entre dos colores. */
const MIN_SHARE = 0.003;

type Lab = [lightness: number, a: number, b: number];

/** OKLab: ahí la distancia entre dos colores se parece a la diferencia que ve una persona. */
function toLab(rgb: Rgb): Lab {
  const [r, g, b] = rgb.map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

const distance = (a: Lab, b: Lab) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

interface Shade {
  rgb: Rgb;
  lab: Lab;
  count: number;
}

/** Junta los píxeles casi idénticos: miles de tonos pasan a ser unos cientos. */
function groupShades(pixels: Uint8ClampedArray): Shade[] {
  const boxes = new Map<number, { count: number; sum: Rgb; exact: Map<number, number> }>();
  for (let i = 0; i < pixels.length; i += 4) {
    if (pixels[i + 3]! < 128) continue; // lo transparente no tiene color
    const [r, g, b] = [pixels[i]!, pixels[i + 1]!, pixels[i + 2]!];
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    let box = boxes.get(key);
    if (!box) boxes.set(key, (box = { count: 0, sum: [0, 0, 0], exact: new Map() }));
    box.count++;
    box.sum[0] += r;
    box.sum[1] += g;
    box.sum[2] += b;
    const exact = (r << 16) | (g << 8) | b;
    box.exact.set(exact, (box.exact.get(exact) ?? 0) + 1);
  }
  return [...boxes.values()].map(({ count, sum, exact }) => {
    // En un logo casi todo es el mismo color exacto: se devuelve ese. En una foto, el promedio.
    const [color, times] = [...exact].reduce((most, item) => (item[1] > most[1] ? item : most));
    const rgb: Rgb =
      times > count / 2
        ? [color >> 16, (color >> 8) & 255, color & 255]
        : (sum.map((total) => Math.round(total / count)) as Rgb);
    return { rgb, lab: toLab(rgb), count };
  });
}

const nearest = (lab: Lab, centers: Lab[]) =>
  centers.reduce((best, center, index) => (distance(lab, center) < distance(lab, centers[best]!) ? index : best), 0);

/** Los colores principales de una imagen, del que más ocupa al que menos. `pixels` va como en ImageData: RGBA. */
export function findColors(pixels: Uint8ClampedArray): FoundColor[] {
  const shades = groupShades(pixels);
  const total = shades.reduce((sum, shade) => sum + shade.count, 0);
  if (!total) return [];

  // Se empieza por el tono más común y se suman los más distintos. La raíz deja entrar a un
  // detalle pequeño pero llamativo, como una flor roja en un campo verde.
  const centers: Lab[] = [];
  const far = shades.map(() => 1);
  while (centers.length < Math.min(MAX_COLORS, shades.length)) {
    let best = 0;
    let bestScore = -1;
    shades.forEach(({ count }, index) => {
      const score = Math.sqrt(count) * far[index]! ** 2;
      if (score > bestScore) [best, bestScore] = [index, score];
    });
    const center = shades[best]!.lab;
    centers.push(center);
    shades.forEach(({ lab }, index) => (far[index] = Math.min(centers.length === 1 ? Infinity : far[index]!, distance(lab, center))));
  }

  // K-means: cada tono va con su centro más cercano y cada centro se mueve al medio de los suyos.
  let groups: Shade[][] = [];
  for (let round = 0; round < 8; round++) {
    groups = centers.map(() => []);
    for (const shade of shades) groups[nearest(shade.lab, centers)]!.push(shade);
    groups.forEach((group, index) => {
      const weight = group.reduce((sum, shade) => sum + shade.count, 0);
      if (!weight) return;
      centers[index] = [0, 1, 2].map((axis) => group.reduce((sum, shade) => sum + shade.lab[axis]! * shade.count, 0) / weight) as Lab;
    });
  }

  // De cada grupo sale su tono más común, y no el promedio: así es un color que sí está en la imagen.
  const found = groups
    .filter((group) => group.length)
    .map((group) => ({
      main: group.reduce((most, shade) => (shade.count > most.count ? shade : most)),
      count: group.reduce((sum, shade) => sum + shade.count, 0),
    }))
    .sort((a, b) => b.count - a.count);

  const distinct: typeof found = [];
  for (const item of found) {
    const same = distinct.find(({ main }) => distance(main.lab, item.main.lab) < SAME);
    if (same) same.count += item.count;
    else distinct.push(item);
  }
  return distinct
    .filter(({ count }) => count / total >= MIN_SHARE)
    .sort((a, b) => b.count - a.count)
    .map(({ main, count }) => ({ rgb: main.rgb, share: count / total }));
}
