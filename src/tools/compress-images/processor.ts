import type { Strength } from '../../shared/compression/levels';

export const formats = ['same', 'jpeg', 'png', 'webp'] as const;
export type Format = (typeof formats)[number];
export const sizes = ['original', '1920', '1280', '800', 'other'] as const;
export type Size = (typeof sizes)[number];
export const modes = ['quality', 'weight'] as const;
export type Mode = (typeof modes)[number];

export interface Options {
  format: Format;
  size: Size;
  /** Lado mayor en píxeles, si `size` es «other». Se guarda como se escribe. */
  side: string;
  mode: Mode;
  /** De 10 a 100. */
  quality: number;
  /** Peso máximo en KB, si `mode` es «weight». */
  weight: string;
}

export const DEFAULTS: Options = { format: 'same', size: 'original', side: '1000', mode: 'quality', quality: 80, weight: '500' };
export const MIN_QUALITY = 10;
export const SIDE = [1, 10_000] as const;
export const WEIGHT = [10, 20_000] as const;

/** La calidad de cada nivel. Se guarda la calidad, no el nivel: así también vale la que se elige deslizando. */
export const QUALITIES: Record<Strength, number> = { light: 90, medium: DEFAULTS.quality, strong: 50 };

const oneOf = <T extends string>(list: readonly T[], value: unknown, normal: T) => list.find((item) => item === value) ?? normal;

/** Lo guardado puede ser de una versión anterior: lo que no se reconozca vuelve a lo normal. */
export const restoreOptions = (saved: Partial<Options>): Options => ({
  format: oneOf(formats, saved.format, DEFAULTS.format),
  size: oneOf(sizes, saved.size, DEFAULTS.size),
  side: typeof saved.side === 'string' ? saved.side : DEFAULTS.side,
  mode: oneOf(modes, saved.mode, DEFAULTS.mode),
  quality: Number.isInteger(saved.quality) && saved.quality! >= MIN_QUALITY && saved.quality! <= 100 ? saved.quality! : DEFAULTS.quality,
  weight: typeof saved.weight === 'string' ? saved.weight : DEFAULTS.weight,
});

export const isBetween = (value: string, [min, max]: readonly [number, number]) =>
  /^\d+$/.test(value) && Number(value) >= min && Number(value) <= max;

export type ImageType = 'image/jpeg' | 'image/png' | 'image/webp';
export const EXTENSIONS: Record<ImageType, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

/** Con «el mismo formato», lo que el navegador no sabe escribir, como HEIC, sale en JPG. Un GIF, en PNG: puede ser transparente. */
export function targetType(format: Format, original: string, canWebp: boolean): ImageType {
  if (format !== 'same') return `image/${format}`;
  if (original === 'image/png' || original === 'image/gif') return 'image/png';
  return original === 'image/webp' && canWebp ? 'image/webp' : 'image/jpeg';
}

/** Lo que de verdad cambia el resultado. Dos opciones con la misma clave darían la misma imagen: no hace falta repetirla. */
export const resultKey = (options: Options, type: ImageType) =>
  [type, longestSide(options), options.mode === 'weight' ? `max ${weightLimit(options)}` : type === 'image/png' ? '' : options.quality].join(' ');

export const longestSide = ({ size, side }: Options) => (size === 'original' ? Infinity : Number(size === 'other' ? side : size));

/** Los formularios no se ponen de acuerdo en si un KB son 1000 o 1024 bytes: con 1000 se cumple en los dos. */
export const weightLimit = ({ weight }: Options) => Number(weight) * 1000;

const LOWEST = 0.4;
const HIGHEST = 0.95;

/**
 * La imagen más nítida que cabe en `limit` bytes. Primero baja la calidad, hasta
 * donde aún se ve bien, y solo si no alcanza reduce el tamaño. `write` crea la
 * imagen con una escala y una calidad de 0 a 1. Null si no hay manera.
 */
export async function fitWeight<T extends { size: number }>(
  write: (scale: number, quality: number) => Promise<T>,
  limit: number,
  /** PNG no tiene calidad que bajar: solo queda reducirlo. */
  hasQuality: boolean,
): Promise<T | null> {
  for (let scale = 1; scale > 0.02; ) {
    const smallest = await write(scale, hasQuality ? LOWEST : 1);
    if (smallest.size <= limit) return hasQuality ? sharpen(write, limit, scale, smallest) : smallest;
    // El peso cambia más o menos con la superficie: la raíz dice cuánto falta reducir cada lado.
    scale *= Math.min(0.9, Math.max(0.2, Math.sqrt(limit / smallest.size)));
  }
  return null;
}

async function sharpen<T extends { size: number }>(write: (scale: number, quality: number) => Promise<T>, limit: number, scale: number, smallest: T) {
  let best = smallest;
  let [low, high] = [LOWEST, HIGHEST];
  for (let turn = 0; turn < 5; turn++) {
    const quality = turn === 0 ? HIGHEST : (low + high) / 2;
    const next = await write(scale, quality);
    if (next.size <= limit) {
      best = next;
      low = quality;
      if (turn === 0) break;
    } else high = quality;
  }
  return best;
}
