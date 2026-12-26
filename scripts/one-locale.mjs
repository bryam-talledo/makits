// Cambiar de idioma abre otra página, así que cada una solo necesita sus textos. Al compilar, cada `texts.ts`
// y las fichas (`tool.ts`) salen en un archivo por idioma, y el mapa de importación de la página dice cuál es
// el suyo. En el código no cambia nada: se sigue escribiendo `texts[locale]`. Al desarrollar van los seis juntos.
import { globSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { locales } from '../src/shared/i18n.ts';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const PREFIX = 'textos/';
/** Las fichas van en un solo archivo: el catálogo las usa todas. */
const CARDS = `${PREFIX}fichas`;
const QUERY = '?idioma=';

const texts = globSync('**/texts.ts', { cwd: src });
const cards = globSync('tools/*/tool.ts', { cwd: src });
/** «tools/merge-pdf/texts.ts» se pide como «textos/tools/merge-pdf». */
const nameOf = (file) => (cards.includes(file) ? CARDS : PREFIX + file.replace(/\/texts\.ts$/, ''));

/** El código con los textos de un solo idioma. De las fichas se deja la dirección en todos: la usa el selector. */
export function keepLocale(code, ast, locale) {
  const cuts = [];
  const nameOfKey = ({ key }) => key?.name ?? key?.value;
  for (const statement of ast.body) {
    for (const { id, init } of (statement.declaration ?? statement).declarations ?? []) {
      // `const en = {…}`: vacío, porque puede usar otros textos en inglés, que tampoco están.
      if (id.name !== locale && locales.includes(id.name)) cuts.push([init.start, init.end, 'undefined']);
      if (statement.type !== 'ExportNamedDeclaration' || init?.type !== 'ObjectExpression') continue;
      for (const property of init.properties) {
        const own = nameOfKey(property);
        if (own === locale || !locales.includes(own)) continue;
        const path = property.value.properties?.find((item) => nameOfKey(item) === 'path');
        cuts.push([property.start, property.end, path ? `${own}: { ${code.slice(path.start, path.end)} }` : `${own}: undefined`]);
      }
    }
  }
  return cuts.reverse().reduce((text, [start, end, put]) => text.slice(0, start) + put + text.slice(end), code);
}

/** Reparte los textos. `chunks` acaba diciendo qué archivo tiene cada uno: idioma → nombre → archivo. */
export function oneLocale(chunks) {
  /** Lo que se compila aparte para cada idioma. */
  const entries = [...texts.map((file) => [nameOf(file), src + file]), [CARDS, CARDS]];
  return {
    name: 'makits-one-locale',
    apply: 'build',
    // Después de que Vite quite los tipos: así se lee como JavaScript.
    enforce: 'post',
    applyToEnvironment: ({ name }) => name === 'client',
    buildStart() {
      for (const [name, id] of entries) {
        for (const locale of locales) this.emitFile({ type: 'chunk', id: id + QUERY + locale, name: `${name.split('/').at(-1)}-${locale}` });
      }
    },
    resolveId: {
      order: 'pre',
      handler(id) {
        if (id.startsWith(CARDS + QUERY)) return `\0${id}`;
        if (id.startsWith(PREFIX)) return { id, external: true };
      },
    },
    load(id) {
      if (!id.startsWith(`\0${CARDS}`)) return;
      return cards.map((file) => `export * from ${JSON.stringify(src + file + id.slice(id.indexOf(QUERY)))};`).join('\n');
    },
    transform(code, id) {
      const [path, locale] = id.split(QUERY);
      const file = path.startsWith(src) && path.slice(src.length);
      if (!texts.includes(file) && !cards.includes(file)) return;
      const ast = this.parse(code);
      if (locale) return { code: keepLocale(code, ast, locale), map: null };
      const names = ast.body.flatMap((statement) => statement.declaration?.declarations?.map((item) => item.id.name) ?? []);
      return { code: `export { ${names.join(', ')} } from ${JSON.stringify(nameOf(file))};`, map: null, moduleSideEffects: false };
    },
    writeBundle(_, bundle) {
      for (const file of Object.values(bundle)) {
        const [path, locale] = (file.facadeModuleId ?? '').split(QUERY);
        if (!locale) continue;
        const name = path === `\0${CARDS}` ? CARDS : nameOf(path.slice(src.length));
        chunks[locale] = { ...chunks[locale], [name]: file.fileName };
      }
    },
  };
}
