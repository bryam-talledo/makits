import type { Locale, Localized } from './i18n';

const REGIONS: Localized<string> = { es: 'es-PE', en: 'en-US' };

export const formatNumber = (locale: Locale, value: number, maximumFractionDigits = 0) =>
  new Intl.NumberFormat(REGIONS[locale], { maximumFractionDigits }).format(value);

export const formatDate = (locale: Locale, time: number) =>
  new Intl.DateTimeFormat(REGIONS[locale], { dateStyle: 'medium', timeStyle: 'short' }).format(time);

export function formatBytes(locale: Locale, bytes: number): string {
  if (bytes < 1024 ** 2) return `${formatNumber(locale, Math.max(1, Math.round(bytes / 1024)))} KB`;
  return `${formatNumber(locale, bytes / 1024 ** 2, 1)} MB`;
}

export const plural = (locale: Locale, count: number, one: string, many: string) =>
  `${formatNumber(locale, count)} ${count === 1 ? one : many}`;
