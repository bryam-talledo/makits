const number = new Intl.NumberFormat('es-PE');
const decimal = new Intl.NumberFormat('es-PE', { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => number.format(value);

export function formatBytes(bytes: number): string {
  if (bytes < 1024 ** 2) return `${number.format(Math.max(1, Math.round(bytes / 1024)))} KB`;
  return `${decimal.format(bytes / 1024 ** 2)} MB`;
}

export const plural = (count: number, one: string, many: string) =>
  `${formatNumber(count)} ${count === 1 ? one : many}`;
