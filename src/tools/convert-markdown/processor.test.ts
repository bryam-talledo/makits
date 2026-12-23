import { describe, expect, it } from 'vitest';
import { safeAddress, toHtml, toHtmlPage, toText } from './processor';

describe('toHtml', () => {
  it.each([
    ['títulos', '# Uno\n## Dos ##\nTres\n===\nCuatro\n---', '<h1>Uno</h1>\n<h2>Dos</h2>\n<h1>Tres</h1>\n<h2>Cuatro</h2>'],
    ['una etiqueta no es un título', '#hola', '<p>#hola</p>'],
    ['énfasis', '**a** *b* ***c*** ~~d~~ __e__ _f_', '<p><strong>a</strong> <em>b</em> <em><strong>c</strong></em> <del>d</del> <strong>e</strong> <em>f</em></p>'],
    ['énfasis dentro de otro', '**a *b* c** *d **e***', '<p><strong>a <em>b</em> c</strong> <em>d <strong>e</strong></em></p>'],
    ['asteriscos y guiones que no son formato', '2 * 3 * 4, mi_variable_larga, **solo', '<p>2 * 3 * 4, mi_variable_larga, **solo</p>'],
    ['escapes', '\\*a\\* \\# C:\\dir', '<p>*a* # C:\\dir</p>'],
    ['código en línea', '`a < b` ``c ` d`` `sin cerrar', '<p><code>a &lt; b</code> <code>c ` d</code> `sin cerrar</p>'],
    ['bloque de código', '```js\nif (a < b) {\n\n  **x**\n}\n```', '<pre><code class="language-js">if (a &lt; b) {\n\n  **x**\n}\n</code></pre>'],
    ['bloque con sangría', 'a\n\n    b\n      c\n\nd', '<p>a</p>\n<pre><code>b\n  c\n</code></pre>\n<p>d</p>'],
    ['saltos de línea', 'a  \nb\\\nc\nd', '<p>a<br>\nb<br>\nc\nd</p>'],
    ['línea divisoria', 'a\n\n---\n* * *', '<p>a</p>\n<hr>\n<hr>'],
    ['cita con varias líneas', '> a\nb\n>\n> - c\n\nd', '<blockquote>\n<p>a\nb</p>\n<ul>\n<li>c</li>\n</ul>\n</blockquote>\n<p>d</p>'],
    ['lista seguida de texto', '- a\n- b\n\nc', '<ul>\n<li>a</li>\n<li>b</li>\n</ul>\n<p>c</p>'],
    ['lista separada', '- a\n\n- b', '<ul>\n<li><p>a</p></li>\n<li><p>b</p></li>\n</ul>'],
    ['lista numerada que no empieza en uno', '3. a\n4. b', '<ol start="3">\n<li>a</li>\n<li>b</li>\n</ol>'],
    ['un año no empieza una lista', 'Fue en\n2026. Después', '<p>Fue en\n2026. Después</p>'],
    ['tareas', '- [x] a\n- [ ] b', '<ul>\n<li><input type="checkbox" disabled checked> a</li>\n<li><input type="checkbox" disabled> b</li>\n</ul>'],
    ['código dentro de una lista', '1. a\n\n   ```\n   b\n   ```\n2. c', '<ol>\n<li>a\n<pre><code>b\n</code></pre></li>\n<li>c</li>\n</ol>'],
    ['enlaces', '[a **b**](https://x.pe "t") <https://y.pe> <a@b.pe>', '<p><a href="https://x.pe" title="t">a <strong>b</strong></a> <a href="https://y.pe">https://y.pe</a> <a href="mailto:a@b.pe">a@b.pe</a></p>'],
    ['enlace suelto', 'Ver (https://x.pe/a_(b)_c?d=1&e=2).', '<p>Ver (<a href="https://x.pe/a_(b)_c?d=1&amp;e=2">https://x.pe/a_(b)_c?d=1&amp;e=2</a>).</p>'],
    ['corchetes sueltos', '[a] [b [c](d) ]e', '<p>[a] [b <a href="d">c</a> ]e</p>'],
    ['dirección como texto de un enlace', '[https://x.pe](https://y.pe)', '<p><a href="https://y.pe">https://x.pe</a></p>'],
    ['imagen', '![un *gato*](gato.png)', '<p><img src="gato.png" alt="un gato"></p>'],
    [
      'tabla',
      'a | b\n:-- | --:\n1 | `x \\| y`\n2',
      '<table>\n<thead>\n<tr><th align="left">a</th><th align="right">b</th></tr>\n</thead>\n<tbody>\n<tr><td align="left">1</td><td align="right"><code>x | y</code></td></tr>\n<tr><td align="left">2</td><td align="right"></td></tr>\n</tbody>\n</table>',
    ],
    ['saltos de Windows', '# a\r\n\r\nb', '<h1>a</h1>\n<p>b</p>'],
    ['nada', ' \n\n', ''],
  ])('%s', (_, markdown, html) => expect(toHtml(markdown)).toBe(html));

  it.each(['- a\n  - b\n    - c\n- d', '- a\n\t- b\n\t\t- c\n- d'])('listas dentro de listas', (markdown) =>
    expect(toHtml(markdown)).toBe('<ul>\n<li>a\n<ul>\n<li>b\n<ul>\n<li>c</li>\n</ul></li>\n</ul></li>\n<li>d</li>\n</ul>'));

  it('acepta dos espacios bajo una lista numerada', () =>
    expect(toHtml('1. a\n  - b\n    - c\n2. d')).toBe(
      '<ol>\n<li>a\n<ul>\n<li>b\n<ul>\n<li>c</li>\n</ul></li>\n</ul></li>\n<li>d</li>\n</ol>',
    ));
});

describe('seguridad', () => {
  it.each([
    '<script>alert(1)</script>',
    '<img src=x onerror=alert(1)>',
    '**<b onclick="x">**',
    '`<script>`',
    '```"><script>\n<script>\n```',
    '|<script>|\n|-|\n|<script>|',
    '![<script>](x"onerror="alert(1))',
    '[a](x "\\"><script>")',
    '<https://x.pe/"onmouseover="x>',
  ])('el HTML escrito en el texto se muestra y no se ejecuta: %s', (markdown) => {
    for (const html of [toHtml(markdown), toHtml(markdown, true), toHtmlPage(markdown, '</title><script>')]) {
      expect(html).not.toMatch(/<script|<img src=x |<b /);
      // Fuera de las comillas de un atributo no queda nada de lo escrito.
      expect(html.replace(/"[^"]*"/g, '')).not.toMatch(/<[^>]*\son\w+=/);
    }
  });

  it.each(['javascript:alert(1)', 'JavaScript:x', ' java\tscript:x', '\x01javascript:x', 'vbscript:x', 'data:text/html,x', 'file:///x', 'blob:x'])(
    'rechaza la dirección %j',
    (address) => expect(safeAddress(address)).toBeNull(),
  );
  it.each(['https://x.pe', 'mailto:a@b.pe', 'tel:1', '#a', 'a/b.md', '/a?b=c:d', ''])('acepta %j', (address) =>
    expect(safeAddress(address)).toBe(address));

  it('un enlace rechazado conserva su texto', () => {
    expect(toHtml('[a](javascript:x)')).toBe('<p><a>a</a></p>');
    expect(toHtml('[a](<java script:x>)')).toBe('<p><a>a</a></p>');
    expect(toHtml('![a](data:image/svg+xml;base64,AAAA)')).toBe('<p><span class="image">a</span></p>');
  });

  it('la vista previa no pide imágenes ni sale de la página', () => {
    expect(toHtml('![gato](https://x.pe/g.png)', true)).toBe('<p><span class="image">gato</span></p>');
    expect(toHtml('![a](data:image/png;base64,AAAA)', true)).toContain('<img src="data:image/png;base64,AAAA"');
    expect(toHtml('[a](otra.md) [b](https://x.pe)', true)).toBe(
      '<p><a>a</a> <a href="https://x.pe" target="_blank" rel="noopener noreferrer">b</a></p>',
    );
  });
});

describe('toHtmlPage', () => {
  it('toma el título del primer encabezado', () => expect(toHtmlPage('## Mi *plan*', 'x')).toContain('<title>Mi plan</title>'));
  it('usa otro si no hay encabezado', () => expect(toHtmlPage('hola', 'informe')).toContain('<title>informe</title>'));
});

describe('toText', () => {
  it.each([
    ['quita los símbolos', '# Uno\n\n**a** *b* `c`\nd\n\n---\n\n> cita', 'Uno\n\na b c d\n\ncita'],
    ['enlaces e imágenes', '[a](https://x.pe) https://y.pe ![gato](g.png) [b](#c) <a@b.pe>', 'a (https://x.pe) https://y.pe gato b a@b.pe'],
    ['listas', '1. a\n   - b\n   - [x] c\n2. d', '1. a\n   - b\n   - [x] c\n2. d'],
    ['código', '```\na\n\n  b\n```', 'a\n\n  b'],
    ['tablas', '|a|b|\n|-|-|\n|**1**|2|', 'a\tb\n1\t2'],
  ])('%s', (_, markdown, text) => expect(toText(markdown)).toBe(text));
});

it.each([
  ['citas', '>'.repeat(50_000)],
  ['listas', '- '.repeat(50_000)],
  ['sangrías', Array.from({ length: 500 }, (_, i) => `${' '.repeat(i * 2)}- a`).join('\n')],
  ['énfasis', '*a '.repeat(50_000) + 'a* '.repeat(50_000)],
  ['marcas mezcladas', '*a _b '.repeat(50_000) + '**c** '.repeat(50_000)],
  ['corchetes', '['.repeat(50_000) + ']('.repeat(50_000)],
  ['enlaces abiertos', '[a](b '.repeat(50_000)],
  ['imágenes', '![a'.repeat(50_000)],
  ['comillas', Array.from({ length: 600 }, (_, i) => '`'.repeat(i + 1)).join(' ')],
  ['espacios', `a${' '.repeat(50_000)}b\n#${' '.repeat(50_000)}c`],
  ['tabla ancha', `${'|'.repeat(50_000)}\n${'|-'.repeat(50_000)}`],
])('no se cuelga ni falla con un texto raro: %s', (_, markdown) => {
  const start = performance.now();
  toHtml(markdown);
  toText(markdown);
  expect(performance.now() - start).toBeLessThan(2000);
});
