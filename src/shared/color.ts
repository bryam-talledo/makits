/** Rojo, verde y azul, de 0 a 255. Todo se convierte a esta forma y desde ella. */
export type Rgb = [red: number, green: number, blue: number];

export const formats = ['HEX', 'RGB', 'HSL'] as const;
export type Format = (typeof formats)[number];

/** Un canal de sRGB (0 a 255) como cantidad de luz, de 0 a 1: lo que piden WCAG y OKLab para sus cuentas. */
export const linear = (value: number) => {
  const part = value / 255;
  return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
};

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

export function formatColor(rgb: Rgb, format: Format): string {
  if (format === 'HEX') return toHex(rgb);
  if (format === 'RGB') return `rgb(${rgb.join(', ')})`;
  const [hue, saturation, lightness] = toHsl(rgb);
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
}
