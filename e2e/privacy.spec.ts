import { createSocket } from 'node:dgram';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { expect, type Request } from '@playwright/test';
import { pdf, test, widthsOf } from './helpers';

// «Elegir con el dedo» solo se usa con pantalla táctil: así también se prueba en escritorio.
test.use({ hasTouch: true });

const SECRET = 'secreto-9f3a';

test('usar las herramientas no envía contenido, nombres ni peticiones externas', async ({ page, context, baseURL }) => {
  const requests: Request[] = [];
  const problems: string[] = [];
  context.on('request', (request) => requests.push(request)); // incluye los workers
  page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', (error) => problems.push(error.message));

  await page.goto('/es/contar-palabras/');
  await page.getByLabel('Tu texto').fill(`Hola ${SECRET}`);
  await expect(page.locator('.counter-main dd')).toHaveText('2');

  await page.goto('/es/comparar-textos/');
  await page.getByRole('textbox', { name: 'Texto original' }).fill(SECRET);
  await page.getByRole('textbox', { name: 'Texto cambiado' }).fill(`${SECRET} más`);
  await expect(page.locator('.compare-pane ins')).toBeVisible();

  await page.goto('/es/transformar-texto/');
  await page.getByLabel('Tu texto').fill(`Hola ${SECRET}`);
  await expect(page.getByRole('textbox', { name: 'Resultado' })).toHaveValue(`Hola ${SECRET}`);
  await page.getByLabel('Buscar', { exact: true }).fill(SECRET);
  await page.getByLabel('Reemplazar por').fill(`otro ${SECRET}`);

  await page.goto('/es/convertir-markdown/');
  await page.getByLabel('Tu Markdown').fill(`# ${SECRET}\n\n![foto](https://example.com/${SECRET}.png)\n\n<img src="https://example.com/${SECRET}">`);
  await expect(page.getByRole('heading', { name: SECRET })).toBeVisible();

  await page.goto('/es/colores-de-una-foto/');
  await page.setInputFiles('input[type=file]', {
    name: `${SECRET}.png`,
    mimeType: 'image/png',
    buffer: await readFile('public/favicon.png'),
  });
  await expect(page.locator('.photo-code').first()).toBeVisible();

  await page.goto('/es/tapar-datos-de-una-foto/');
  await page.setInputFiles('input[type=file]', { name: `${SECRET}.png`, mimeType: 'image/png', buffer: await readFile('public/favicon.png') });
  await page.getByRole('button', { name: 'Añadir recuadro' }).click();
  const redacted = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar tapada' }).click();
  await redacted;

  for (const [path, action] of [
    ['/es/comprimir-imagenes/', 'Descargar en PNG'],
    ['/es/quitar-datos-de-fotos/', 'Descargar sin datos'],
    ['/es/imagenes-a-pdf/', 'Crear y descargar'],
  ] as const) {
    await page.goto(path);
    await page.setInputFiles('input[type=file]', { name: `${SECRET}.png`, mimeType: 'image/png', buffer: await readFile('public/favicon.png') });
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: action, exact: true }).click();
    await download;
  }

  await page.goto('/es/generar-contrasenas/');
  await expect(page.locator('.password-value')).not.toBeEmpty();
  await page.getByRole('button', { name: 'Generar otra' }).click();

  await page.goto('/es/ruleta-para-decidir/');
  await page.getByLabel('Opciones, una por línea').fill(`${SECRET}\n${SECRET}`);
  await page.getByLabel('Quitar la que salga').check();
  await page.getByRole('button', { name: 'Girar', exact: true }).click();
  // El giro dura 4,5 s: con el plazo normal de 5 s, en un equipo cargado no llegaba
  await expect(page.locator('.wheel-result strong')).toHaveText(SECRET, { timeout: 15_000 });

  await page.goto('/es/elegir-con-el-dedo/');
  await page.getByText('Dos equipos').click();

  await page.goto('/es/temporizador-pomodoro/');
  await page.getByRole('button', { name: 'Empezar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();

  await page.goto('/es/convertir-colores/');
  await page.getByLabel('O escribe su código').fill('#ff0000');

  for (const path of ['/es/separar-pdf/', '/es/ordenar-pdf/']) {
    await page.goto(path);
    await page.setInputFiles('input[type=file]', await pdf(`${SECRET}.pdf`, [100, 200]));
    await expect(page.locator('.pdf-thumb img')).toHaveCount(2);
  }

  const saved = async (action: string) => {
    const event = page.waitForEvent('download');
    await page.getByRole('button', { name: action }).click();
    await event;
  };
  await page.goto('/es/girar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf(`${SECRET}.pdf`, [100]));
  await page.getByRole('button', { name: 'Girar todas' }).click();
  await saved('Descargar PDF');

  await page.goto('/es/numerar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf(`${SECRET}.pdf`, [100]));
  await saved('Descargar PDF');

  await page.goto('/es/contrasena-pdf/');
  await page.setInputFiles('input[type=file]', await pdf(`${SECRET}.pdf`, [100]));
  await page.getByLabel('Contraseña nueva').fill(SECRET);
  await saved('Proteger y descargar');

  await page.goto('/es/firmar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf(`${SECRET}.pdf`, [100]));
  await page.locator('.sign-pad canvas').click();
  await page.getByRole('button', { name: 'Usar esta firma' }).click();
  await page.getByRole('button', { name: 'Texto', exact: true }).click();
  await page.getByRole('textbox', { name: 'Texto' }).fill(SECRET);
  await saved('Firmar y descargar');

  await page.goto('/es/comprimir-pdf/');
  await page.setInputFiles('input[type=file]', await pdf(`${SECRET}.pdf`, [100]));
  await expect(page.locator('.action-bar').getByText('ya está muy ajustado')).toBeVisible();

  await page.goto('/es/codigo-qr/');
  await page.getByLabel('Tu enlace o texto').fill(SECRET);
  await saved('Descargar imagen');

  await page.goto('/es/unir-pdf/');
  await page.setInputFiles('input[type=file]', [await pdf(`${SECRET}.pdf`, [100]), await pdf('b.pdf', [200])]);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  await download;
  // Seguir en otra herramienta tampoco deja rastro del archivo en el historial del navegador.
  await page.getByRole('button', { name: /^Seguir con otra/ }).click();
  await page.getByRole('button', { name: 'Girar PDF' }).click();
  await expect(page.getByText(`${SECRET}-unido.pdf`)).toBeVisible();
  // Solo el número de paso y cuándo se abrió la página. Y en la dirección, la herramienta.
  expect(await page.evaluate(() => history.state)).toEqual({ step: 1, page: await page.evaluate(() => performance.timeOrigin) });
  expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/es/girar-pdf/');

  expect(requests.length).toBeGreaterThan(0);
  for (const request of requests.filter((request) => !request.url().startsWith('blob:'))) {
    expect(new URL(request.url()).origin).toBe(baseURL);
    expect(request.method()).toBe('GET');
    expect(request.postData()).toBeNull();
    expect(new URL(request.url()).search).toBe('');
    expect(request.url()).not.toContain(SECRET);
  }
  expect(problems).toEqual([]);

  const stored = await page.evaluate(async () => ({
    session: { ...sessionStorage },
    cookies: document.cookie,
    databases: (await indexedDB.databases()).length,
    caches: (await caches.keys()).length,
  }));
  // Solo recuerda opciones y las herramientas usadas. Las contraseñas, únicamente si se activa su historial; nunca los textos ni los nombres de archivo.
  const kept = await page.evaluate(() => ({ ...localStorage }));
  expect(Object.keys(kept).sort()).toEqual(['makits-color', 'makits-recents']);
  expect(JSON.stringify(kept)).not.toContain(SECRET);
  expect(stored).toEqual({ session: { 'makits-visited': 'es' }, cookies: '', databases: 0, caches: 0 });
});

test('el navegador bloquea cualquier envío, en la página y en el worker', async ({ page }) => {
  const workerReady = page.waitForEvent('worker');
  await page.goto('/es/unir-pdf/');
  const worker = await workerReady;
  const attempt = () => fetch('/', { method: 'POST', body: 'x' }).then(() => 'enviado', () => 'bloqueado');
  expect(await page.evaluate(attempt)).toBe('bloqueado');
  expect(await worker.evaluate(attempt)).toBe('bloqueado');
});

test('tampoco sale nada por WebRTC, que la CSP no alcanza', async ({ page }) => {
  const outside = createSocket('udp4');
  let packets = 0;
  outside.on('message', () => packets++);
  outside.bind(0, '127.0.0.1');
  await once(outside, 'listening');
  const attempt = async (port: number) => {
    try {
      const connection = new RTCPeerConnection({ iceServers: [{ urls: `stun:127.0.0.1:${port}` }] });
      connection.createDataChannel('x');
      await connection.setLocalDescription(await connection.createOffer());
    } catch {} // según la versión, el navegador puede negarse a crearla
    await new Promise((done) => setTimeout(done, 1500));
  };
  const { port } = outside.address();

  // Sin las cabeceras sí sale: así se sabe que la prueba detectaría una fuga.
  await page.route('**/sin-proteger', (route) => route.fulfill({ contentType: 'text/html', body: '<title>x</title>' }));
  await page.goto('/sin-proteger');
  await page.evaluate(attempt, port);
  expect(packets).toBeGreaterThan(0);

  await page.goto('/es/contar-palabras/');
  packets = 0;
  await page.evaluate(attempt, port);
  expect(packets).toBe(0);
  outside.close();
});

test('funciona sin conexión después de abrir la página', async ({ page, context }) => {
  await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
  await context.setOffline(true);
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  expect(await widthsOf(await download)).toEqual([100, 200]);
});

test('lo que las guías dicen que funciona sin conexión, funciona', async ({ page, context }) => {
  await page.goto('/es/quitar-datos-de-fotos/', { waitUntil: 'networkidle' });
  await context.setOffline(true);
  await page.setInputFiles('input[type=file]', 'public/favicon.png');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar sin datos', exact: true }).click();
  await download;

  await context.setOffline(false);
  await page.goto('/es/comparar-textos/', { waitUntil: 'networkidle' });
  await context.setOffline(true);
  await page.getByRole('textbox', { name: 'Texto original' }).fill('uno');
  await page.getByRole('textbox', { name: 'Texto cambiado' }).fill('uno dos');
  await expect(page.locator('.compare-pane ins')).toBeVisible();
});

test('la web se sirve con sus cabeceras de seguridad', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  for (const rule of ["default-src 'none'", "connect-src 'none'", "form-action 'none'", "frame-ancestors 'none'"]) {
    expect(headers['content-security-policy']).toContain(rule);
  }
  expect(headers).toMatchObject({
    'connection-allowlist': '(response-origin "https://*:*/*" "http://*:*/*"); redirects=allow',
    'referrer-policy': 'no-referrer',
    'x-content-type-options': 'nosniff',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  });
});
