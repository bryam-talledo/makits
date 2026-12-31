// Sirve dist/ aplicando public/_headers y public/_redirects como lo hará el alojamiento. `astro preview`
// ignora ese archivo, y sin él no se puede comprobar la política del worker.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
const port = Number(process.env.PORT ?? 4322);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};

const rules = [];
for (const line of (await readFile(join(root, '_headers'), 'utf8')).split('\n')) {
  if (!line.trim() || line.trim().startsWith('#')) continue;
  if (!line.startsWith(' ')) rules.push({ prefix: line.trim().replace(/\*$/, ''), headers: [] });
  else {
    // «! Nombre» quita una cabecera que el alojamiento pondría solo.
    const removed = line.match(/^\s*!\s*(\S+)/);
    const [, name, value] = removed ? [, removed[1], null] : line.match(/^\s*([^:]+):\s*(.*)$/);
    rules.at(-1).headers.push([name, value]);
  }
}

const redirects = (await readFile(join(root, '_redirects'), 'utf8'))
  .split('\n')
  .filter((line) => line.startsWith('/'))
  .map((line) => line.split(/\s+/))
  .map(([from, to, status]) => ({ from, to, status }));
/** La cabecera que Cloudflare Pages arma solo con las precargas de una página que no llevan más atributos. */
const linkHeader = (html) =>
  [...html.matchAll(/<link rel="(preconnect|preload|modulepreload)" href="([^"]+)"(?: as="([^"]+)")?\s*\/?>/g)]
    .map(([, rel, href, as]) => `<${href}>; rel="${rel}"${as ? `; as=${as}` : ''}`)
    .join(', ');

/** Las direcciones de antes y la suya de ahora. */
const moved = new Map(redirects.filter(({ status }) => status === '301').map(({ from, to }) => [from, to]));

createServer(async (request, response) => {
  const { pathname, search } = new URL(request.url, 'http://localhost');
  const path = normalize(decodeURIComponent(pathname));
  const own = rules.filter((rule) => path.startsWith(rule.prefix)).flatMap((rule) => rule.headers);
  for (const [name, value] of own) if (value !== null) response.setHeader(name, value);
  try {
    const file = path.endsWith('/') ? `${path}index.html` : path;
    const body = await readFile(join(root, file));
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    const link = extname(file) === '.html' && linkHeader(body.toString());
    if (link && !own.some(([name, value]) => value === null && name === 'Link')) response.setHeader('Link', link);
    response.end(body);
  } catch {
    const now = moved.get(path.endsWith('/') ? path : `${path}/`);
    if (now) {
      response.writeHead(301, { Location: now + search }).end();
      return;
    }
    response.statusCode = 404;
    response.setHeader('Content-Type', types['.html']);
    // Como Cloudflare: el 404.html de la carpeta del idioma o, si no hay, el de la raíz.
    const translated = await readFile(join(root, path.split('/')[1], '404.html')).catch(() => null);
    response.end(translated ?? (await readFile(join(root, '404.html'))));
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
