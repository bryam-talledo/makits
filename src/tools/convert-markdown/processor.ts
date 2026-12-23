import { parse, plainText, type Block, type Inline } from './parser';

const escapeHtml = (text: string) =>
  text.replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]!);

/** El navegador ignora estos caracteres dentro de una dirección: podrían esconder «java script:». */
const cleanAddress = (address: string) => address.replace(/[\x00-\x20\x7f]/g, '');

/** La dirección si es segura, o null. Sin esquema es relativa y no puede ejecutar nada. */
export function safeAddress(address: string): string | null {
  const clean = cleanAddress(address);
  return /^(https?|mailto|tel):/i.test(clean) || !/^[^/?#]*:/.test(clean) ? clean : null;
}

const safeImage = (address: string) =>
  /^data:image\/(png|jpeg|gif|webp);base64,[\w+/=]+$/i.test(cleanAddress(address)) ? cleanAddress(address) : safeAddress(address);

/**
 * El HTML del texto. Todo lo escrito pasa por escapeHtml: si trae etiquetas, se ven
 * y no se ejecutan. Con `preview` es el que se muestra dentro de Makits: los enlaces
 * abren otra pestaña, para no perder el texto, y las imágenes de internet no se piden.
 */
export const toHtml = (markdown: string, preview = false) => blocksToHtml(parse(markdown), preview);

const blocksToHtml = (blocks: Block[], preview: boolean) => blocks.map((block) => blockToHtml(block, preview)).join('\n');

function blockToHtml(block: Block, preview: boolean): string {
  const inline = (nodes: Inline[]) => inlineToHtml(nodes, preview);
  switch (block.type) {
    case 'heading':
      return `<h${block.level}>${inline(block.children)}</h${block.level}>`;
    case 'paragraph':
      return `<p>${inline(block.children)}</p>`;
    case 'code': {
      const language = block.language && ` class="language-${escapeHtml(block.language)}"`;
      return `<pre><code${language}>${escapeHtml(block.text)}\n</code></pre>`;
    }
    case 'quote':
      return `<blockquote>\n${blocksToHtml(block.children, preview)}\n</blockquote>`;
    case 'rule':
      return '<hr>';
    case 'list': {
      const tag = block.start === null ? 'ul' : 'ol';
      const start = block.start === null || block.start === 1 ? '' : ` start="${block.start}"`;
      const items = block.items.map(({ checked, children }) => {
        const box = checked === null ? '' : `<input type="checkbox" disabled${checked ? ' checked' : ''}> `;
        const parts = children.map((child) =>
          child.type === 'paragraph' && !block.loose ? inline(child.children) : blockToHtml(child, preview),
        );
        return `<li>${box}${parts.join('\n')}</li>`;
      });
      return `<${tag}${start}>\n${items.join('\n')}\n</${tag}>`;
    }
    case 'table': {
      const row = (cells: Inline[][], tag: string) =>
        `<tr>${cells
          .map((cell, column) => {
            const align = block.align[column];
            return `<${tag}${align ? ` align="${align}"` : ''}>${inline(cell)}</${tag}>`;
          })
          .join('')}</tr>`;
      const body = block.rows.length ? `\n<tbody>\n${block.rows.map((cells) => row(cells, 'td')).join('\n')}\n</tbody>` : '';
      return `<table>\n<thead>\n${row(block.head, 'th')}\n</thead>${body}\n</table>`;
    }
  }
}

function inlineToHtml(nodes: Inline[], preview: boolean): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
          return escapeHtml(node.text);
        case 'code':
          return `<code>${escapeHtml(node.text)}</code>`;
        case 'break':
          return '<br>\n';
        case 'image': {
          const src = safeImage(node.src);
          if (src === null || (preview && !src.startsWith('data:'))) return `<span class="image">${escapeHtml(node.alt || node.src)}</span>`;
          return `<img src="${escapeHtml(src)}" alt="${escapeHtml(node.alt)}"${titleOf(node.title)}>`;
        }
        case 'link': {
          const children = inlineToHtml(node.children, preview);
          const href = safeAddress(node.href);
          // Una dirección relativa llevaría a otra página de Makits, que no es la del texto.
          if (href === null || (preview && !/^[a-z]+:/i.test(href))) return `<a>${children}</a>`;
          const tab = preview ? ' target="_blank" rel="noopener noreferrer"' : '';
          return `<a href="${escapeHtml(href)}"${titleOf(node.title)}${tab}>${children}</a>`;
        }
        default:
          return `<${node.type}>${inlineToHtml(node.children, preview)}</${node.type}>`;
      }
    })
    .join('');
}

const titleOf = (title: string) => (title ? ` title="${escapeHtml(title)}"` : '');

/** Una página completa, para que el archivo se abra bien con doble clic. */
export function toHtmlPage(markdown: string, fallbackTitle: string) {
  const heading = parse(markdown).find((block) => block.type === 'heading');
  const title = (heading && plainText(heading.children).trim()) || fallbackTitle;
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
body { max-width: 44rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui, sans-serif; overflow-wrap: break-word; }
img { max-width: 100%; }
pre { padding: 1rem; overflow-x: auto; background: #f3f3f3; }
blockquote { margin-left: 0; padding-left: 1rem; border-left: 4px solid #ccc; }
table { border-collapse: collapse; }
th, td { padding: 0.375rem 0.75rem; border: 1px solid #ccc; }
</style>
</head>
<body>
${toHtml(markdown)}
</body>
</html>
`;
}

/** El texto sin símbolos. Las tablas van con tabuladores, para pegarlas en una hoja de cálculo. */
export const toText = (markdown: string) => blocksToText(parse(markdown));

const blocksToText = (blocks: Block[]) =>
  blocks
    .filter((block) => block.type !== 'rule')
    .map(blockToText)
    .join('\n\n');

function blockToText(block: Block): string {
  switch (block.type) {
    case 'heading':
    case 'paragraph':
      return inlineToText(block.children);
    case 'code':
      return block.text;
    case 'quote':
      return blocksToText(block.children);
    case 'table':
      return [block.head, ...block.rows].map((row) => row.map(inlineToText).join('\t')).join('\n');
    case 'list':
      return block.items
        .map(({ checked, children }, index) => {
          const marker = block.start === null ? '- ' : `${block.start + index}. `;
          const box = checked === null ? '' : checked ? '[x] ' : '[ ] ';
          const text = children.map(blockToText).join(block.loose ? '\n\n' : '\n');
          return marker + box + text.replace(/\n(?=[^\n])/g, `\n${' '.repeat(marker.length)}`);
        })
        .join(block.loose ? '\n\n' : '\n');
    case 'rule':
      return '';
  }
}

function inlineToText(nodes: Inline[]): string {
  return nodes
    .map((node) => {
      switch (node.type) {
        case 'text':
          return node.text.replaceAll('\n', ' ');
        case 'code':
          return node.text;
        case 'break':
          return '\n';
        case 'image':
          return node.alt;
        case 'link': {
          const label = inlineToText(node.children);
          const address = node.href.replace(/^mailto:/i, '');
          return !address || address.startsWith('#') || label === address ? label : `${label} (${address})`;
        }
        default:
          return inlineToText(node.children);
      }
    })
    .join('');
}
