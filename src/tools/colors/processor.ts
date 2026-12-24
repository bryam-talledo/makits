import type { Rgb } from '../../shared/color';

function fromHsl(hue: number, saturation: number, lightness: number): Rgb {
  const s = saturation / 100;
  const l = lightness / 100;
  const amplitude = s * Math.min(l, 1 - l);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    return Math.round((l - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255);
  };
  return [channel(0), channel(8), channel(4)];
}

const NUMBER = String.raw`(\d+(?:\.\d+)?)`;
const GAP = String.raw`(?:\s*,\s*|\s+)`;
const RGB = new RegExp(`^(?:rgb\\(\\s*)?${NUMBER}${GAP}${NUMBER}${GAP}${NUMBER}\\s*\\)?$`);
const HSL = new RegExp(`^hsl\\(\\s*${NUMBER}(?:deg|°)?${GAP}${NUMBER}%?${GAP}${NUMBER}%?\\s*\\)?$`);

/** Acepta #c9b3f7, c9b3f7, #fff, rgb(…), 201, 179, 247 y hsl(…). Devuelve null si no es un color. */
export function parseColor(text: string): Rgb | null {
  const value = text.trim().toLowerCase();
  const hex = value.match(/^#?([\da-f]{3}|[\da-f]{6})$/)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    return [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16)) as Rgb;
  }
  const rgb = value.match(RGB)?.slice(1).map((number) => Math.round(Number(number)));
  if (rgb) return rgb.every((number) => number <= 255) ? (rgb as Rgb) : null;
  const hsl = value.match(HSL)?.slice(1).map(Number) as [number, number, number] | undefined;
  if (hsl) return hsl[0] <= 360 && hsl[1] <= 100 && hsl[2] <= 100 ? fromHsl(...hsl) : null;
  return null;
}

/** Cuánta luz da un color, de 0 a 1, según las pautas de accesibilidad WCAG 2. */
function luminance(rgb: Rgb): number {
  const [red, green, blue] = rgb.map((value) => {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }) as Rgb;
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

/** De 1 (el mismo color) a 21 (negro sobre blanco). Da igual cuál sea el texto. */
export function contrast(a: Rgb, b: Rgb): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

/** Contraste mínimo que pide WCAG 2.2 para cada uso, en su nivel normal (AA) y en el exigente (AAA). */
export const uses = [
  { key: 'text', AA: 4.5, AAA: 7 },
  { key: 'large', AA: 3, AAA: 4.5 },
  { key: 'icons', AA: 3, AAA: null },
] as const;
