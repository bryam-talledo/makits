import { diffArrays, diffWordsWithSpace } from 'diff';

/** Un trozo de línea; `changed` marca lo que no está en la otra versión. */
export interface Part {
  text: string;
  changed: boolean;
}

export type SideName = 'before' | 'after';

export interface Line {
  /** Número de línea en su texto. */
  number: number;
  text: string;
}

/** Una línea de cada texto, frente a frente. Si falta un lado, esa línea solo está en el otro texto. */
export interface Row {
  before?: Line;
  after?: Line;
  /** A qué diferencia pertenece, desde 0. Sin valor, la línea es igual en los dos textos. */
  difference?: number;
}

export interface Comparison {
  rows: Row[];
  /** Grupos de líneas seguidas que cambiaron. */
  differences: number;
  removed: number;
  added: number;
}

/** Dos textos enormes y muy distintos podrían congelar la página: pasado este tiempo se afina menos. */
const TIMEOUT_MS = 1500;
/** Con más líneas cambiadas que estas, la comparación exacta tarda demasiado y se hace por tramos. */
const MAX_LINE_CHANGES = 1000;
/** Con más cambios que estos, resaltar palabras sueltas deja de ayudar. */
const MAX_WORD_CHANGES = 400;
/** Buscar parejas compara todas las líneas de un bloque entre sí: con bloques mayores se emparejan en orden. */
const MAX_PAIRS = 10_000;
const MAX_PAIRING_LENGTH = 200_000;
/** De 0 a 1: cuánto deben parecerse dos líneas para ser versiones de la misma. */
const MIN_SIMILARITY = 0.4;

const toLines = (text: string) => text.replace(/\r\n?/g, '\n').split('\n');

/** Qué palabras cambiaron entre dos versiones de una línea. Null si no se parecen: entonces no se resalta nada. */
export function compareWords(before: string, after: string): Record<SideName, Part[]> | null {
  const changes = diffWordsWithSpace(before, after, { maxEditLength: MAX_WORD_CHANGES });
  const common = changes?.filter((change) => !change.added && !change.removed) ?? [];
  if (!common.some((change) => change.value.trim())) return null;
  const side = (hidden: 'added' | 'removed') =>
    changes!.filter((change) => !change[hidden]).map((change) => ({ text: change.value, changed: change.added || change.removed }));
  return { before: side('added'), after: side('removed') };
}

const knownWords = new WeakMap<Row, ReturnType<typeof compareWords>>();

/** Las palabras que cambiaron en una fila. Se guardan porque la misma fila se dibuja en varios sitios. */
export function wordsOf(row: Row) {
  if (row.difference === undefined || !row.before || !row.after) return null;
  let words = knownWords.get(row);
  if (words === undefined) knownWords.set(row, (words = compareWords(row.before.text, row.after.text)));
  return words;
}

function countWords(line: string) {
  const words = new Map<string, number>();
  for (const word of line.match(/[\p{L}\p{N}]+/gu) ?? []) words.set(word, (words.get(word) ?? 0) + 1);
  return words;
}

const total = (words: Map<string, number>) => [...words.values()].reduce((sum, count) => sum + count, 0);

/**
 * Qué línea quitada corresponde a cada agregada, sin cruzarlas: de todas las
 * formas de emparejarlas se queda con la que más palabras en común reúne.
 */
function findPairs(before: string[], after: string[]): [number, number][] {
  if (before.length * after.length > MAX_PAIRS) return [];
  if ([...before, ...after].reduce((sum, line) => sum + line.length, 0) > MAX_PAIRING_LENGTH) return [];

  const oldWords = before.map(countWords);
  const newWords = after.map(countWords);
  const oldTotals = oldWords.map(total);
  const newTotals = newWords.map(total);
  const similarity = (i: number, j: number) => {
    let common = 0;
    for (const [word, count] of oldWords[i]!) common += Math.min(count, newWords[j]!.get(word) ?? 0);
    return common && (2 * common) / (oldTotals[i]! + newTotals[j]!);
  };

  // best[i][j]: lo mejor que se logra con las líneas desde i y desde j.
  const best = Array.from({ length: before.length + 1 }, () => new Float64Array(after.length + 1));
  const paired = before.map(() => new Uint8Array(after.length));
  for (let i = before.length - 1; i >= 0; i--) {
    for (let j = after.length - 1; j >= 0; j--) {
      const skip = Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
      const score = similarity(i, j);
      const pair = score >= MIN_SIMILARITY ? score + best[i + 1]![j + 1]! : 0;
      paired[i]![j] = pair > skip ? 1 : 0;
      best[i]![j] = Math.max(pair, skip);
    }
  }

  const pairs: [number, number][] = [];
  for (let i = 0, j = 0; i < before.length && j < after.length; ) {
    if (paired[i]![j]) pairs.push([i++, j++]);
    else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else j++;
  }
  return pairs;
}

interface Change {
  type: 'same' | 'removed' | 'added';
  lines: string[];
}

/** La comparación exacta. Null si hay demasiados cambios o se acaba el tiempo. */
function compareExactly(before: string[], after: string[], deadline: number): Change[] | null {
  const timeout = Math.max(1, deadline - performance.now());
  const changes = diffArrays(before, after, { timeout, maxEditLength: MAX_LINE_CHANGES });
  return changes?.map(({ added, removed, value }) => ({ type: added ? 'added' : removed ? 'removed' : 'same', lines: value })) ?? null;
}

/**
 * Las líneas que salen una sola vez en cada texto y en el mismo orden: dan puntos
 * seguros para partir los textos en tramos. Es la idea de «patience diff».
 */
function findAnchors(before: string[], after: string[]): [number, number][] {
  const places = (lines: string[]) => {
    const found = new Map<string, number>();
    lines.forEach((line, index) => found.set(line, found.has(line) ? -1 : index));
    return found;
  };
  const inAfter = places(after);
  const candidates: [number, number][] = [];
  for (const [line, index] of places(before)) {
    const match = inAfter.get(line) ?? -1;
    if (index >= 0 && match >= 0) candidates.push([index, match]);
  }
  candidates.sort((a, b) => a[0] - b[0]);

  // La serie creciente más larga: `tails[n]` es el candidato en que acaba la mejor de largo n + 1.
  const tails: number[] = [];
  const previous: number[] = [];
  candidates.forEach(([, match], index) => {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (candidates[tails[middle]!]![1] < match) low = middle + 1;
      else high = middle;
    }
    previous[index] = tails[low - 1] ?? -1;
    tails[low] = index;
  });
  const anchors: [number, number][] = [];
  for (let index = tails.at(-1) ?? -1; index >= 0; index = previous[index]!) anchors.push(candidates[index]!);
  return anchors.reverse();
}

function compareLines(before: string[], after: string[], deadline: number): Change[] {
  const exact = compareExactly(before, after, deadline);
  if (exact) return exact;

  const changes: Change[] = [];
  const add = (type: Change['type'], lines: string[]) => {
    if (!lines.length) return;
    const last = changes.at(-1);
    if (last?.type === type) for (const line of lines) last.lines.push(line);
    else changes.push({ type, lines: [...lines] });
  };
  let i = 0;
  let j = 0;
  for (const [oldAnchor, newAnchor] of [...findAnchors(before, after), [before.length, after.length] as const]) {
    const oldLines = before.slice(i, oldAnchor);
    const newLines = after.slice(j, newAnchor);
    const inside = oldLines.length && newLines.length ? compareExactly(oldLines, newLines, deadline) : null;
    if (inside) for (const change of inside) add(change.type, change.lines);
    else {
      add('removed', oldLines);
      add('added', newLines);
    }
    add('same', before.slice(oldAnchor, oldAnchor + 1));
    i = oldAnchor + 1;
    j = newAnchor + 1;
  }
  return changes;
}

/**
 * Primero se buscan las líneas iguales, como hace Git. Las que quedan entre ellas
 * son una diferencia: cada línea quitada se pone frente a la agregada que más se
 * le parece.
 */
export function compareTexts(before: string, after: string): Comparison {
  const deadline = performance.now() + TIMEOUT_MS;
  const changes = compareLines(toLines(before), toLines(after), deadline);

  const rows: Row[] = [];
  let beforeNumber = 1;
  let afterNumber = 1;
  let differences = 0;
  let removed = 0;
  let added = 0;

  for (let i = 0; i < changes.length; ) {
    if (changes[i]!.type === 'same') {
      for (const text of changes[i++]!.lines) rows.push({ before: { number: beforeNumber++, text }, after: { number: afterNumber++, text } });
      continue;
    }
    // Lo quitado y lo agregado llegan en bloques seguidos: se tratan juntos.
    const oldLines: string[] = [];
    const newLines: string[] = [];
    for (; i < changes.length && changes[i]!.type !== 'same'; i++) {
      const target = changes[i]!.type === 'removed' ? oldLines : newLines;
      for (const line of changes[i]!.lines) target.push(line);
    }

    // Lo que queda sin pareja entre dos parejas comparte filas, para no dejar huecos de más.
    let oldIndex = 0;
    let newIndex = 0;
    const push = (oldEnd: number, newEnd: number) => {
      while (oldIndex < oldEnd || newIndex < newEnd) {
        const row: Row = { difference: differences };
        if (oldIndex < oldEnd) row.before = { number: beforeNumber++, text: oldLines[oldIndex++]! };
        if (newIndex < newEnd) row.after = { number: afterNumber++, text: newLines[newIndex++]! };
        rows.push(row);
      }
    };
    for (const [oldPair, newPair] of performance.now() < deadline ? findPairs(oldLines, newLines) : []) {
      push(oldPair, newPair);
      push(oldPair + 1, newPair + 1);
    }
    push(oldLines.length, newLines.length);
    differences++;
    removed += oldLines.length;
    added += newLines.length;
  }
  return { rows, differences, removed, added };
}

/** Filas seguidas de una misma diferencia, o iguales en los dos textos. */
export interface Segment {
  difference?: number;
  rows: Row[];
}

/** Las diferencias muy largas se parten, para poder resaltarlas poco a poco. */
export function toSegments(rows: Row[], maxChanged = 100): Segment[] {
  const segments: Segment[] = [];
  for (const row of rows) {
    const last = segments.at(-1);
    const full = row.difference !== undefined && last && last.rows.length >= maxChanged;
    if (last && last.difference === row.difference && !full) last.rows.push(row);
    else segments.push({ difference: row.difference, rows: [row] });
  }
  return segments;
}

export type Block = { type: 'rows' | 'folded'; rows: Row[] };

/**
 * Deja unas pocas líneas iguales alrededor de cada cambio y pliega el resto.
 * Los bloques visibles tienen un máximo de filas, para poder dibujarlos por partes.
 */
export function foldEqual(rows: Row[], context = 3, maxRows = 200): Block[] {
  const visible = new Uint8Array(rows.length);
  rows.forEach((row, index) => {
    if (row.difference !== undefined) visible.fill(1, Math.max(0, index - context), index + context + 1);
  });
  // Plegar una sola línea ocuparía lo mismo que mostrarla.
  rows.forEach((_, index) => {
    if (!visible[index] && visible[index - 1] !== 0 && visible[index + 1] !== 0) visible[index] = 1;
  });
  const blocks: Block[] = [];
  rows.forEach((row, index) => {
    const type = visible[index] ? 'rows' : 'folded';
    const last = blocks.at(-1);
    if (last?.type === type && (type === 'folded' || last.rows.length < maxRows)) last.rows.push(row);
    else blocks.push({ type, rows: [row] });
  });
  return blocks;
}
