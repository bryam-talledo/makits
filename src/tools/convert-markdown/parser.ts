/**
 * Lee Markdown y lo convierte en un árbol, sin librerías. Sigue a CommonMark en lo
 * más usado y suma tablas, tachado, tareas y enlaces sueltos, como GitHub. No
 * cubre enlaces por referencia, notas al pie, entidades (&copy;) ni HTML: todo
 * eso se queda como texto, tal como se escribió.
 */
export type Align = 'left' | 'center' | 'right' | null;

export type Inline =
  | { type: 'text' | 'code'; text: string }
  | { type: 'strong' | 'em' | 'del'; children: Inline[] }
  | { type: 'link'; href: string; title: string; children: Inline[] }
  | { type: 'image'; src: string; title: string; alt: string }
  | { type: 'break' };

export type Block =
  | { type: 'heading'; level: number; children: Inline[] }
  | { type: 'paragraph'; children: Inline[] }
  | { type: 'code'; language: string; text: string }
  | { type: 'quote'; children: Block[] }
  | { type: 'list'; start: number | null; loose: boolean; items: ListItem[] }
  | { type: 'table'; align: Align[]; head: Inline[][]; rows: Inline[][][] }
  | { type: 'rule' };

export interface ListItem {
  /** Null si no es una tarea. */
  checked: boolean | null;
  children: Block[];
}

/** Más niveles que estos no los escribe nadie, y agotarían la pila del navegador. */
const MAX_DEPTH = 20;
const MAX_EMPHASIS = 50;

export function parse(markdown: string): Block[] {
  const lines = markdown
    .replace(/^\uFEFF/, '')
    .split(/\r\n?|\n/)
    // La sangría puede traer tabuladores: cada uno llega hasta el siguiente múltiplo de cuatro.
    .map((line) => line.replace(/^[ \t]+/, (indent) => [...indent].reduce((all, char) => all + (char === '\t' ? ' '.repeat(4 - (all.length % 4)) : ' '), '')));
  return parseBlocks(lines, 0);
}

const HEADING = /^ {0,3}(#{1,6})(?![^ \t])(.*)$/;
const RULE = /^ {0,3}([-*_])[ \t]*(?:\1[ \t]*){2,}$/;
const FENCE = /^( {0,3})(`{3,}(?=[^`]*$)|~{3,})(.*)$/;
const QUOTE = /^ {0,3}> ?/;
const MARKER = /^( {0,3})([-*+]|(\d{1,9})[.)])( +|$)/;
const UNDERLINE = /^ {0,3}(=+|-+)[ \t]*$/;

const isBlank = (line: string) => !line.trim();
const indentOf = (line: string) => line.length - line.trimStart().length;

/** Si la línea corta un párrafo que venía de antes. */
function interrupts(line: string, next: string | undefined) {
  if (HEADING.test(line) || RULE.test(line) || FENCE.test(line) || QUOTE.test(line)) return true;
  const marker = MARKER.exec(line);
  // «2026. Fue un buen año» en medio de un párrafo no es una lista: solo la empieza el 1.
  if (marker && marker[0].length < line.length && (!marker[3] || Number(marker[3]) === 1)) return true;
  return isTable(line, next);
}

function parseBlocks(lines: string[], depth: number): Block[] {
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;
    if (isBlank(line)) {
      i++;
      continue;
    }

    if (indentOf(line) >= 4) {
      const from = i;
      while (i < lines.length && (isBlank(lines[i]!) || indentOf(lines[i]!) >= 4)) i++;
      const text = lines.slice(from, i).map((item) => item.slice(4)).join('\n');
      blocks.push({ type: 'code', language: '', text: text.trimEnd() });
      continue;
    }

    const fence = FENCE.exec(line);
    if (fence) {
      const [, indent, mark, info] = fence as unknown as [string, string, string, string];
      const code: string[] = [];
      for (i++; i < lines.length; i++) {
        const end = lines[i]!.trim();
        if (indentOf(lines[i]!) < 4 && end.length >= mark.length && end === mark[0]!.repeat(end.length)) break;
        code.push(lines[i]!.slice(Math.min(indent.length, indentOf(lines[i]!))));
      }
      i++;
      blocks.push({ type: 'code', language: info.trim().split(/\s/)[0]!, text: code.join('\n') });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const text = heading[2]!.trim().replace(/(^|[ \t])#+$/, '');
      blocks.push({ type: 'heading', level: heading[1]!.length, children: parseInline(text) });
      i++;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: 'rule' });
      i++;
      continue;
    }

    if (depth < MAX_DEPTH && QUOTE.test(line)) {
      const inner: string[] = [];
      for (; i < lines.length; i++) {
        const quoted = QUOTE.test(lines[i]!);
        // Un párrafo citado puede seguir en la línea de abajo sin repetir el «>».
        if (!quoted && (isBlank(lines[i]!) || isBlank(inner.at(-1)!) || interrupts(lines[i]!, lines[i + 1]))) break;
        inner.push(quoted ? lines[i]!.replace(QUOTE, '') : lines[i]!);
      }
      blocks.push({ type: 'quote', children: parseBlocks(inner, depth + 1) });
      continue;
    }

    if (depth < MAX_DEPTH && MARKER.test(line)) {
      const list = parseList(lines, i, depth);
      blocks.push(list.block);
      i = list.end;
      continue;
    }

    if (isTable(line, lines[i + 1])) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]!).map(alignOf);
      const rows: Inline[][][] = [];
      for (i += 2; i < lines.length && !isBlank(lines[i]!) && !interrupts(lines[i]!, undefined); i++) {
        const cells = splitRow(lines[i]!);
        rows.push(head.map((_, column) => parseInline(cells[column] ?? '')));
      }
      blocks.push({ type: 'table', align, head: head.map(parseInline), rows });
      continue;
    }

    const paragraph = [line];
    let level = 0;
    for (i++; i < lines.length && !isBlank(lines[i]!); i++) {
      const underline = UNDERLINE.exec(lines[i]!);
      if (underline) {
        level = underline[1]![0] === '=' ? 1 : 2;
        i++;
        break;
      }
      if (interrupts(lines[i]!, lines[i + 1])) break;
      paragraph.push(lines[i]!);
    }
    const children = parseInline(paragraph.map((item) => item.trimStart()).join('\n').trimEnd());
    blocks.push(level ? { type: 'heading', level, children } : { type: 'paragraph', children });
  }
  return blocks;
}

function parseList(lines: string[], from: number, depth: number): { block: Block; end: number } {
  const first = MARKER.exec(lines[from]!)!;
  /** «-», «*» y «+» hacen listas distintas, igual que «1.» y «1)». */
  const kind = first[2]!.at(-1);
  const items: ListItem[] = [];
  let loose = false;
  let i = from;

  while (i < lines.length) {
    const line = lines[i]!;
    const marker = MARKER.exec(line);
    if (!marker || marker[2]!.at(-1) !== kind || RULE.test(line)) break;

    const indent = marker[1]!.length;
    const spaces = marker[4]!.length;
    let width = indent + marker[2]!.length + (spaces >= 1 && spaces <= 4 ? spaces : 1);
    const inner = [line.slice(width)];
    let blanks = 0;

    for (i++; i < lines.length; i++) {
      const next = lines[i]!;
      if (isBlank(next)) {
        blanks++;
        continue;
      }
      const own = indentOf(next);
      // Mucha gente pone solo dos espacios bajo «1.»: también vale como sublista.
      if (own < width && own >= indent + 2 && MARKER.test(next)) width = own;
      const lazy = !blanks && !isBlank(inner.at(-1)!) && !MARKER.test(next) && !interrupts(next, lines[i + 1]);
      if (own < width && !lazy) break;
      for (; blanks; blanks--) inner.push('');
      inner.push(next.slice(Math.min(width, own)));
    }
    // Una línea en blanco solo separa la lista si después viene otro elemento.
    const sibling = i < lines.length ? MARKER.exec(lines[i]!) : null;
    if (blanks && sibling?.[2]!.at(-1) === kind) loose = true;

    const task = /^\[([ xX])\][ \t]+(?=\S)/.exec(inner[0]!);
    if (task) inner[0] = inner[0]!.slice(task[0].length);
    const children = parseBlocks(inner, depth + 1);
    if (children.filter((block) => block.type === 'paragraph').length > 1) loose = true;
    items.push({ checked: task ? task[1] !== ' ' : null, children });
  }
  return { block: { type: 'list', start: first[3] ? Number(first[3]) : null, loose, items }, end: i };
}

function isTable(line: string, next: string | undefined) {
  if (!next?.includes('|') || !line.includes('|') || indentOf(next) >= 4) return false;
  const marks = splitRow(next);
  return marks.every((mark) => /^:?-+:?$/.test(mark)) && splitRow(line).length === marks.length;
}

function splitRow(line: string): string[] {
  const cells = line.trim().replace(/^\|/, '').split(/(?<!\\)\|/);
  if (cells.length > 1 && !cells.at(-1)!.trim()) cells.pop();
  return cells.map((cell) => cell.trim().replaceAll('\\|', '|'));
}

function alignOf(mark: string): Align {
  if (mark.endsWith(':')) return mark.startsWith(':') ? 'center' : 'right';
  return mark.startsWith(':') ? 'left' : null;
}

/** Asteriscos, guiones bajos o virgulillas que quizá den formato: se sabe al encontrar su pareja. */
interface Delimiter {
  type: 'delimiter';
  char: string;
  count: number;
  opens: boolean;
  closes: boolean;
}
type Token = Inline | Delimiter;

const ESCAPE = /\\([!-/:-@[-`{-~])/g;
const unescape = (text: string) => text.replace(ESCAPE, '$1');
/** Lo que sigue a «[texto]»: (dirección "título"). */
const TARGET = /\(\s*(?:<([^<>\n]*)>|((?:\\.|[^\s\\()]|\((?:\\.|[^\s\\()])*\))*))(?:\s+(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'))?\s*\)/sy;
const ANGLE_LINK = /<((?:https?:\/\/|mailto:)[^\s<>]*|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)>/iy;
const BARE_LINK = /https?:\/\/[^\s<>[\]]+/iy;
const PLAIN = /[^\\`*_~[\]!<\nh]+/iy;

export function parseInline(text: string): Inline[] {
  const tokens: Token[] = [];
  let brackets: { at: number; image: boolean; active: boolean }[] = [];
  /** Largos de comillas invertidas que ya no se cierran: evita buscarlos otra vez. */
  const unclosed = new Set<number>();
  let i = 0;

  const addText = (value: string) => {
    const last = tokens.at(-1);
    // Lo que abre un corchete debe quedar en su propio texto.
    if (last?.type === 'text' && brackets.at(-1)?.at !== tokens.length - 1) last.text += value;
    else tokens.push({ type: 'text', text: value });
  };
  const match = (pattern: RegExp) => {
    pattern.lastIndex = i;
    return pattern.exec(text);
  };
  const addLink = (label: string, href: string) => tokens.push({ type: 'link', href, title: '', children: [{ type: 'text', text: label }] });

  while (i < text.length) {
    const char = text[i]!;
    const plain = match(PLAIN);
    if (plain) {
      addText(plain[0]);
      i += plain[0].length;
      continue;
    }

    if (char === '\\') {
      const next = text[i + 1] ?? '';
      if (next === '\n') tokens.push({ type: 'break' });
      else addText(/[!-/:-@[-`{-~]/.test(next) ? next : char + next);
      i += 2;
      continue;
    }

    if (char === '\n') {
      const last = tokens.at(-1);
      const isBreak = last?.type === 'text' && last.text.endsWith('  ');
      if (last?.type === 'text') last.text = last.text.replace(/(?<! ) +$/, '');
      if (isBreak) tokens.push({ type: 'break' });
      else addText('\n');
      i++;
      continue;
    }

    if (char === '`') {
      const length = runLength(text, i);
      const end = unclosed.has(length) ? -1 : closingTicks(text, i + length, length);
      if (end < 0) {
        unclosed.add(length);
        addText('`'.repeat(length));
        i += length;
        continue;
      }
      const code = text.slice(i + length, end).replaceAll('\n', ' ');
      const padded = code.startsWith(' ') && code.endsWith(' ') && code.trim();
      tokens.push({ type: 'code', text: padded ? code.slice(1, -1) : code });
      i = end + length;
      continue;
    }

    if (char === '*' || char === '_' || char === '~') {
      const count = runLength(text, i);
      const token = delimiter(text, i, count);
      if (char === '~' && count !== 2) addText(char.repeat(count));
      else tokens.push(token);
      i += count;
      continue;
    }

    if (char === '[' || (char === '!' && text[i + 1] === '[')) {
      const image = char === '!';
      brackets.push({ at: tokens.length, image, active: true });
      tokens.push({ type: 'text', text: image ? '![' : '[' });
      i += image ? 2 : 1;
      continue;
    }

    if (char === ']') {
      const opener = brackets.pop();
      i++;
      const target = opener?.active ? match(TARGET) : null;
      if (!opener || !target) {
        addText(']');
        continue;
      }
      const children = pair(tokens.splice(opener.at).slice(1));
      const address = unescape(target[1] ?? target[2] ?? '');
      const title = unescape(target[3] ?? target[4] ?? '');
      if (opener.image) tokens.push({ type: 'image', src: address, title, alt: plainText(children) });
      else {
        tokens.push({ type: 'link', href: address, title, children: withoutLinks(children) });
        // Un enlace no puede llevar otro dentro.
        brackets = brackets.map((bracket) => (bracket.image ? bracket : { ...bracket, active: false }));
      }
      i += target[0].length;
      continue;
    }

    if (char === '<') {
      const link = match(ANGLE_LINK);
      if (link) {
        const address = link[1]!;
        addLink(address, /^(https?|mailto):/i.test(address) ? address : `mailto:${address}`);
        i += link[0].length;
        continue;
      }
    } else if (!/[\p{L}\p{N}]/u.test(text[i - 1] ?? '')) {
      const link = match(BARE_LINK);
      if (link) {
        const address = trimAddress(link[0]);
        addLink(address, address);
        i += address.length;
        continue;
      }
    }
    addText(char);
    i++;
  }
  return pair(tokens);
}

function runLength(text: string, from: number) {
  let end = from;
  while (text[end] === text[from]) end++;
  return end - from;
}

function closingTicks(text: string, from: number, length: number) {
  for (let at = text.indexOf('`', from); at >= 0; at = text.indexOf('`', at)) {
    const run = runLength(text, at);
    if (run === length) return at;
    at += run;
  }
  return -1;
}

/** El punto o el paréntesis que cierra la frase no es parte de la dirección. */
function trimAddress(address: string) {
  let end = address.length;
  let extra = address.split(')').length - address.split('(').length;
  for (; end; end--) {
    const last = address[end - 1]!;
    if (last === ')' && extra > 0) extra--;
    else if (!/[.,;:!?'"*_~\]]/.test(last)) break;
  }
  return address.slice(0, end);
}

/** Decide si puede abrir o cerrar según lo que tiene a los lados: «2 * 3» y «mi_variable_larga» no dan formato. */
function delimiter(text: string, at: number, count: number): Delimiter {
  const char = text[at]!;
  const before = text[at - 1] ?? ' ';
  const after = text[at + count] ?? ' ';
  const isSpace = (item: string) => /\s/.test(item);
  const isSign = (item: string) => /[\p{P}\p{S}]/u.test(item);
  const left = !isSpace(after) && (!isSign(after) || isSpace(before) || isSign(before));
  const right = !isSpace(before) && (!isSign(before) || isSpace(after) || isSign(after));
  const strict = char === '_';
  return {
    type: 'delimiter',
    char,
    count,
    opens: left && (!strict || !right || isSign(before)),
    closes: right && (!strict || !left || isSign(after)),
  };
}

/** Une cada marca que abre con la que la cierra. Las que quedan solas vuelven a ser texto. */
function pair(tokens: Token[]): Inline[] {
  const out: Token[] = [];
  let openers: { at: number; token: Delimiter }[] = [];

  for (const token of tokens) {
    if (token.type !== 'delimiter') {
      out.push(token);
      continue;
    }
    const closer = { ...token };
    while (closer.closes && closer.count) {
      const found = openers.findLastIndex(
        ({ token: opener }) =>
          opener.char === closer.char &&
          // Regla de CommonMark para casos como **a*b**: la suma no puede ser múltiplo de tres.
          !((opener.closes || closer.opens) && (opener.count + closer.count) % 3 === 0 && (opener.count % 3 || closer.count % 3)),
      );
      if (found < 0) break;
      const { at, token: opener } = openers[found]!;
      const used = Math.min(opener.count, closer.count, 2);
      const children = out.splice(at + 1).map(asText);
      out.push({ type: closer.char === '~' ? 'del' : used === 2 ? 'strong' : 'em', children });
      opener.count -= used;
      closer.count -= used;
      openers = openers.slice(0, opener.count ? found + 1 : found);
      if (!opener.count) out.splice(at, 1);
    }
    if (!closer.count) continue;
    if (closer.opens && openers.length < MAX_EMPHASIS) openers.push({ at: out.length, token: closer });
    out.push(closer);
  }
  return out.map(asText);
}

const asText = (token: Token): Inline =>
  token.type === 'delimiter' ? { type: 'text', text: token.char.repeat(token.count) } : token;

/** Una dirección escrita dentro del texto de un enlace no es otro enlace. */
const withoutLinks = (nodes: Inline[]): Inline[] =>
  nodes.flatMap((node) => {
    if (node.type === 'link') return withoutLinks(node.children);
    return 'children' in node ? [{ ...node, children: withoutLinks(node.children) }] : [node];
  });

/** Solo las palabras, sin formato. */
export const plainText = (nodes: Inline[]): string =>
  nodes
    .map((node) => {
      if (node.type === 'break') return '\n';
      if (node.type === 'image') return node.alt;
      return 'children' in node ? plainText(node.children) : node.text;
    })
    .join('');
