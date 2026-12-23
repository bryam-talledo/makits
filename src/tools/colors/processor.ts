/** Rojo, verde y azul, de 0 a 255. Todo se convierte a esta forma y desde ella. */
export type Rgb = [red: number, green: number, blue: number];

export const formats = ['HEX', 'RGB', 'HSL'] as const;
export type Format = (typeof formats)[number];

export const toHex = (rgb: Rgb) => `#${rgb.map((value) => value.toString(16).padStart(2, '0')).join('')}`;

function toHsl([red, green, blue]: Rgb): [number, number, number] {
  const [r, g, b] = [red / 255, green / 255, blue / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const range = max - min;
  const lightness = (max + min) / 2;
  if (!range) return [0, 0, Math.round(lightness * 100)];
  const saturation = range / (1 - Math.abs(2 * lightness - 1));
  // Cada canal domina un tercio de la rueda; los otros dos dicen cuánto se desvía.
  const sector = max === r ? ((g - b) / range + 6) % 6 : max === g ? (b - r) / range + 2 : (r - g) / range + 4;
  return [Math.round(sector * 60) % 360, Math.round(saturation * 100), Math.round(lightness * 100)];
}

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

export function formatColor(rgb: Rgb, format: Format): string {
  if (format === 'HEX') return toHex(rgb);
  if (format === 'RGB') return `rgb(${rgb.join(', ')})`;
  const [hue, saturation, lightness] = toHsl(rgb);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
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
