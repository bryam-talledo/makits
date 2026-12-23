import type { Comparison, Line, SideName } from './processor';

/** Líneas iguales que se dejan alrededor de cada cambio, como hace Git. */
const CONTEXT = 3;

interface Entry {
  sign: ' ' | '-' | '+';
  text: string;
}

/**
 * Las diferencias en el formato «unificado» de Git, el que entienden `git apply`,
 * `patch` y los editores. Sale de lo mismo que se ve en pantalla.
 */
export function toUnifiedDiff({ rows }: Comparison, names: Record<SideName, string>): string {
  const last = { before: 0, after: 0 };
  for (const { before, after } of rows) {
    if (before) last.before = before.number;
    if (after) last.after = after.number;
  }
  /** «a\n» se ve como dos líneas, la segunda vacía; para Git es una sola que termina en salto. */
  const read = (line: Line | undefined, side: SideName) => {
    if (!line) return null;
    if (line.number < last[side]) return line.text;
    return line.text ? `${line.text}\n\\ No newline at end of file` : null;
  };

  const entries: Entry[] = [];
  // En cada cambio, Git pone primero todo lo quitado y después todo lo agregado.
  let added: Entry[] = [];
  const flush = () => {
    for (const entry of added) entries.push(entry);
    added = [];
  };
  for (const row of rows) {
    const [before, after] = [read(row.before, 'before'), read(row.after, 'after')];
    if (before === after) {
      if (before === null) continue;
      flush();
      entries.push({ sign: ' ', text: before });
      continue;
    }
    if (before !== null) entries.push({ sign: '-', text: before });
    if (after !== null) added.push({ sign: '+', text: after });
  }
  flush();

  const lines = [`--- ${label('a', names.before)}`, `+++ ${label('b', names.after)}`];
  let oldLine = 1;
  let newLine = 1;
  let done = 0;
  const advance = (end: number) => {
    for (; done < end; done++) {
      if (entries[done]!.sign !== '+') oldLine++;
      if (entries[done]!.sign !== '-') newLine++;
    }
  };
  for (let index = 0; index < entries.length; index++) {
    if (entries[index]!.sign === ' ') continue;
    // Dos cambios cuyas líneas de alrededor se tocan van en el mismo bloque.
    let change = index;
    for (let next = index; next < entries.length && next <= change + 2 * CONTEXT + 1; next++) if (entries[next]!.sign !== ' ') change = next;
    const start = Math.max(0, index - CONTEXT);
    const end = Math.min(entries.length, change + CONTEXT + 1);
    advance(start);
    const [oldStart, newStart] = [oldLine, newLine];
    advance(end);
    lines.push(`@@ -${range(oldStart, oldLine)} +${range(newStart, newLine)} @@`);
    for (const { sign, text } of entries.slice(start, end)) lines.push(sign + text);
    index = end - 1;
  }
  return `${lines.join('\n')}\n`;
}

/** Un nombre con espacios lleva un tabulador al final, para que se sepa dónde acaba. */
const label = (prefix: string, name: string) => `${prefix}/${name}${/\s/.test(name) ? '\t' : ''}`;

/** Primera línea y cantidad. Si no hay ninguna, el formato pide la línea anterior. */
function range(start: number, end: number) {
  const count = end - start;
  if (count === 1) return `${start}`;
  return `${count ? start : start - 1},${count}`;
}
