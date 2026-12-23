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
