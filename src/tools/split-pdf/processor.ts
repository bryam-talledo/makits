import type { Part } from '../../shared/pdf/pdf.worker';

/** Primera y última página de un grupo, contando desde 1. */
export type Range = [first: number, last: number];

export type Mode = 'one' | 'groups' | 'pages';

/**
 * Lee «1-3, 5, 8-10» y respeta el orden escrito. Devuelve null si algo no se
 * entiende o si una página no existe: mejor avisar que adivinar.
 */
export function parseRanges(text: string, total: number): Range[] | null {
  const pieces = text.split(/[,;]/).map((piece) => piece.trim()).filter(Boolean);
  const ranges: Range[] = [];
  for (const piece of pieces) {
    const match = piece.match(/^(\d+)(?:\s*[-–]\s*(\d+))?$/);
    if (!match) return null;
    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    if (first < 1 || last < first || last > total) return null;
    ranges.push([first, last]);
  }
  return ranges;
}

const formatRange = ([first, last]: Range) => (first === last ? `${first}` : `${first}-${last}`);

/** Lo contrario: junta las páginas seguidas. [1, 2, 3, 5] pasa a «1-3, 5». */
export function formatPages(pages: number[]): string {
  const ranges: Range[] = [];
  for (const page of [...pages].sort((a, b) => a - b)) {
    const last = ranges.at(-1);
    if (last && page === last[1] + 1) last[1] = page;
    else ranges.push([page, page]);
  }
  return ranges.map(formatRange).join(', ');
}

const expand = ([first, last]: Range) => Array.from({ length: last - first + 1 }, (_, i) => first + i);

/** Las páginas pedidas, sin repetir y en el orden escrito. */
export const pagesOf = (ranges: Range[]) => [...new Set(ranges.flatMap(expand))];

/** Qué archivos hay que crear. Los nombres llevan ceros delante para que se ordenen bien. */
export function toParts(ranges: Range[], mode: Mode, name: string, label: string, total: number): Part[] {
  const digits = String(total).length;
  const pad = (page: number) => String(page).padStart(digits, '0');
  const part = (suffix: string, pages: number[]): Part => ({ name: `${name}-${suffix}.pdf`, pages: pages.map((page) => page - 1) });
  const pages = pagesOf(ranges);
  if (!pages.length) return [];
  if (mode === 'one') return [part(label, pages)];
  if (mode === 'pages') return pages.map((page) => part(pad(page), [page]));
  // Dos grupos iguales darían dos archivos con el mismo nombre: basta con uno.
  const groups = new Map(ranges.map((range) => [range.map(pad).join('-'), range]));
  return [...groups].map(([key, range]) => part(range[0] === range[1] ? pad(range[0]) : key, expand(range)));
}
