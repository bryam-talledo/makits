import type { Locale, Localized } from './i18n';

const REGIONS: Localized<string> = {
  es: 'es-PE',
  en: 'en-US',
  pt: 'pt-BR',
  fr: 'fr-FR',
  de: 'de-DE',
  it: 'it-IT',
};

export const formatNumber = (locale: Locale, value: number, maximumFractionDigits = 0) =>
  new Intl.NumberFormat(REGIONS[locale], { maximumFractionDigits }).format(value);

export const formatPercent = (locale: Locale, value: number) =>
  new Intl.NumberFormat(REGIONS[locale], { style: 'percent' }).format(value);

export const formatDate = (locale: Locale, time: number) =>
  new Intl.DateTimeFormat(REGIONS[locale], { dateStyle: 'medium', timeStyle: 'short' }).format(time);

/** Solo el día y en cifras, como en un formulario: 05/03/2027 en Perú y 03/05/2027 en Estados Unidos. */
export const formatDay = (locale: Locale, time: number) =>
  new Intl.DateTimeFormat(REGIONS[locale], { day: '2-digit', month: '2-digit', year: 'numeric' }).format(time);

const DURATIONS = [
  ['year', 365.25 * 86400],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
] as const;

/** Duración aproximada, en la unidad más grande que quepa y con dos cifras: «7.5 días», «1,900 años». */
export function formatDuration(locale: Locale, seconds: number): string {
  const [unit, size] = DURATIONS.find(([, size]) => seconds >= size) ?? DURATIONS.at(-1)!;
  return new Intl.NumberFormat(REGIONS[locale], { style: 'unit', unit, unitDisplay: 'long', maximumSignificantDigits: 2 }).format(seconds / size);
}

/** Para cosas pequeñas: por debajo de 1 KB da los bytes exactos. */
export const formatSize = (locale: Locale, bytes: number) =>
  bytes < 1024
    ? new Intl.NumberFormat(REGIONS[locale], { style: 'unit', unit: 'byte', unitDisplay: 'long' }).format(bytes)
    : `${formatNumber(locale, bytes / 1024, 1)} KB`;

export function formatBytes(locale: Locale, bytes: number): string {
  if (bytes < 1024 ** 2) return `${formatNumber(locale, Math.max(1, Math.round(bytes / 1024)))} KB`;
  return `${formatNumber(locale, bytes / 1024 ** 2, 1)} MB`;
}

/** Cada idioma decide cuándo usa el singular: en francés y portugués, también con cero. */
export const plural = (locale: Locale, count: number, one: string, many: string) =>
  `${formatNumber(locale, count)} ${new Intl.PluralRules(REGIONS[locale]).select(count) === 'one' ? one : many}`;
