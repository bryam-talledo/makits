// Sirve dist/ aplicando public/_headers como lo hará Netlify. `astro preview`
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
    const [, name, value] = line.match(/^\s*([^:]+):\s*(.*)$/);
    rules.at(-1).headers.push([name, value]);
  }
}

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  for (const rule of rules) {
    if (path.startsWith(rule.prefix)) for (const [name, value] of rule.headers) response.setHeader(name, value);
  }
  try {
    const file = path.endsWith('/') ? `${path}index.html` : path;
    const body = await readFile(join(root, file));
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.end(body);
  } catch {
    response.statusCode = 404;
    response.end('No encontrado');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
