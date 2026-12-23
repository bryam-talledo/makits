import { diffArrays, diffWordsWithSpace } from 'diff';

/** Un trozo de línea; `changed` marca lo que no está en la otra versión. */
export interface Part {
  text: string;
  changed: boolean;
}

export interface Line {
  type: 'same' | 'removed' | 'added';
  /** Número de línea en cada texto. */
  before?: number;
  after?: number;
  parts: Part[];
}

export interface Comparison {
  lines: Line[];
  removed: number;
  added: number;
}

/** Dos textos enormes y muy distintos podrían congelar la página: pasado este tiempo se abandona. */
const TIMEOUT_MS = 1500;
/** Con más cambios que estos, resaltar palabras sueltas deja de ayudar. */
const MAX_WORD_CHANGES = 400;

const toLines = (text: string) => text.replace(/\r\n?/g, '\n').split('\n');
const whole = (text: string): Part[] => [{ text, changed: false }];

/** Qué palabras cambiaron entre dos versiones de una línea. Null si no se parecen: entonces no se resalta nada. */
function compareWords(before: string, after: string): [Part[], Part[]] | null {
  const changes = diffWordsWithSpace(before, after, { maxEditLength: MAX_WORD_CHANGES });
  const common = changes?.filter((change) => !change.added && !change.removed) ?? [];
  if (!common.some((change) => change.value.trim())) return null;
  const side = (hidden: 'added' | 'removed') =>
    changes!.filter((change) => !change[hidden]).map((change) => ({ text: change.value, changed: change.added || change.removed }));
  return [side('added'), side('removed')];
}

/**
 * Como Git: primero se buscan las líneas iguales, y las que quedan entre ellas
 * son las quitadas y las agregadas. Dentro de cada bloque se emparejan en orden
 * para señalar las palabras que cambiaron. Devuelve null si tarda demasiado.
 */
export function compareTexts(before: string, after: string): Comparison | null {
  const changes = diffArrays(toLines(before), toLines(after), { timeout: TIMEOUT_MS });
  if (!changes) return null;

  const lines: Line[] = [];
  let removed = 0;
  let added = 0;
  let beforeNumber = 1;
  let afterNumber = 1;

  for (let i = 0; i < changes.length; i++) {
    const change = changes[i]!;
    if (!change.added && !change.removed) {
      for (const text of change.value) lines.push({ type: 'same', before: beforeNumber++, after: afterNumber++, parts: whole(text) });
      continue;
    }
    // Lo quitado y lo agregado llegan en dos bloques seguidos: se tratan juntos.
    const next = changes[i + 1];
    const pair = next && (next.added || next.removed) ? [change, next] : [change];
    if (pair.length === 2) i++;
    const oldLines = pair.find((item) => item.removed)?.value ?? [];
    const newLines = pair.find((item) => item.added)?.value ?? [];
    const words = oldLines.map((text, index) => (index < newLines.length ? compareWords(text, newLines[index]!) : null));
    oldLines.forEach((text, index) => lines.push({ type: 'removed', before: beforeNumber++, parts: words[index]?.[0] ?? whole(text) }));
    newLines.forEach((text, index) => lines.push({ type: 'added', after: afterNumber++, parts: words[index]?.[1] ?? whole(text) }));
    removed += oldLines.length;
    added += newLines.length;
  }
  return { lines, removed, added };
}

export type Block = { type: 'lines' | 'folded'; lines: Line[] };

/** Deja unas pocas líneas iguales alrededor de cada cambio y pliega el resto. */
export function foldEqual(lines: Line[], context = 3): Block[] {
  const visible = new Uint8Array(lines.length);
  lines.forEach((line, index) => {
    if (line.type !== 'same') visible.fill(1, Math.max(0, index - context), index + context + 1);
  });
  const blocks: Block[] = [];
  lines.forEach((line, index) => {
    const type = visible[index] ? 'lines' : 'folded';
    const last = blocks.at(-1);
    if (last?.type === type) last.lines.push(line);
    else blocks.push({ type, lines: [line] });
  });
  // Plegar una sola línea ocuparía lo mismo que mostrarla.
  return blocks.map((block) => (block.lines.length === 1 ? { ...block, type: 'lines' } : block));
}
