import { expect, type Page } from '@playwright/test';
import { texts } from '../src/catalog/texts';
import { locales } from '../src/shared/i18n';
import { mergePdf } from '../src/tools/merge-pdf/tool';
import { chooseLanguage, image, paste, pdf, test, widthsOf } from './helpers';

// Lo que se puede hacer con un resultado sin descargarlo, y pegar imágenes en vez de abrirlas.

const next = (page: Page) => page.getByRole('button', { name: /^Seguir con otra/ });
const heading = (page: Page) => page.getByRole('heading', { level: 1 });

async function openMerge(page: Page, path = '/es/unir-pdf/') {
  await page.goto(path);
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByText('El PDF final tendrá 2 páginas')).toBeVisible();
}

test('se unen dos PDF, se giran y se separan sin descargar lo del medio', async ({ page }) => {
  const downloads: string[] = [];
  page.on('download', (download) => downloads.push(download.suggestedFilename()));
  await openMerge(page);
  await next(page).click();

  await expect(heading(page)).toHaveText('¿Qué quieres hacer con tu PDF?');
  await expect(heading(page)).toBeFocused();
  await expect(page.getByText('a-unido.pdf')).toBeVisible();
  await expect(page.locator('.catalog strong')).toHaveText(['Separar PDF', 'Ordenar PDF', 'Girar PDF', 'Numerar PDF', 'Firmar PDF', 'Comprimir PDF', 'Contraseña de PDF']);
  // Con el mismo aspecto que en la portada.
  await expect(page.locator('.card').first()).toHaveCSS('border-style', 'solid');
  await page.getByRole('button', { name: 'Girar PDF' }).click();
  await page.getByRole('button', { name: 'Girar todas' }).click();
  await next(page).click();

  await expect(page.getByText('a-unido-girado.pdf')).toBeVisible();
  await page.getByRole('button', { name: 'Separar PDF' }).click();
  await page.getByLabel('Páginas', { exact: true }).fill('2');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Separar y descargar' }).click();
  expect(await widthsOf(await download)).toEqual([200]);
  expect(downloads).toEqual(['a-unido-girado-separado.pdf']);
});

test('al volver, cada herramienta sigue como estaba', async ({ page }) => {
  await openMerge(page);
  await page.getByRole('button', { name: 'Bajar a.pdf' }).click();
  await next(page).click();
  await page.getByRole('button', { name: 'Girar PDF' }).click();
  await page.getByRole('button', { name: 'Girar la página 1' }).click();
  await next(page).click();
  await page.getByRole('button', { name: 'Unir PDF' }).click();
  await expect(page.locator('.merge-list strong')).toHaveText(['b-unido-girado.pdf']);

  await page.getByRole('button', { name: 'Volver a Girar PDF' }).click();
  await expect(heading(page)).toHaveText('Girar PDF');
  await expect(next(page)).toBeFocused();

  // También con el gesto de retroceder del teléfono.
  await page.goBack();
  await expect(page).toHaveURL(/unir-pdf/);
  await expect(heading(page)).toHaveText('Unir PDF');
  await expect(page.locator('.merge-list strong')).toHaveText(['b.pdf', 'a.pdf']);
  await expect(next(page)).toBeFocused();

  // Y sigue viva: se puede cambiar y volver a unir.
  await page.getByRole('button', { name: 'Bajar b.pdf' }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  expect(await widthsOf(await download)).toEqual([100, 200]);
});

test('la dirección, el título y el idioma son los de la herramienta que se ve', async ({ page }) => {
  await openMerge(page);
  await next(page).click();
  // Mientras se elige, sigue siendo la página de la que se viene.
  await expect(page).toHaveURL(/\/unir-pdf\/$/);
  await page.getByRole('button', { name: 'Comprimir PDF' }).click();
  await expect(page).toHaveURL(/\/comprimir-pdf\/$/);
  await expect(page).toHaveTitle('Comprimir PDF escaneado sin subirlo | Makits');
  await expect(page.locator('link[hreflang=en]')).toHaveAttribute('href', 'https://makits.bryam-talledo-github.workers.dev/compress-pdf/');

  await page.getByRole('button', { name: 'Volver a Unir PDF' }).click();
  await expect(page).toHaveURL(/\/unir-pdf\/$/);
  await expect(page).toHaveTitle('Unir PDF sin subir tus archivos | Makits');
  await expect(page.locator('link[hreflang=en]')).toHaveAttribute('href', 'https://makits.bryam-talledo-github.workers.dev/merge-pdf/');
  // Avanzar no enseña un paso ya cerrado ni pierde lo que hay.
  await page.goForward();
  await expect(page).toHaveURL(/\/unir-pdf\/$/);
  await expect(page.locator('.merge-list strong')).toHaveText(['a.pdf', 'b.pdf']);

  await next(page).click();
  await page.getByRole('button', { name: 'Comprimir PDF' }).click();
  await chooseLanguage(page, 'English');
  await expect(heading(page)).toHaveText('Compress PDF');
});

test('al recargar se queda en la herramienta que se veía, y atrás lleva a la anterior', async ({ page }) => {
  await openMerge(page);
  await next(page).click();
  await page.getByRole('button', { name: 'Girar PDF' }).click();
  await page.getByRole('button', { name: 'Girar todas' }).click();
  await next(page).click();
  await page.getByRole('button', { name: 'Comprimir PDF' }).click();
  await expect(page.locator('.compress-weight')).toBeVisible();

  await page.reload();
  await expect(heading(page)).toHaveText('Comprimir PDF');
  await expect(page.locator('.drop-zone')).toBeVisible();
  for (const name of ['Girar PDF', 'Unir PDF']) {
    await page.goBack();
    await expect(heading(page)).toHaveText(name);
    await expect(page.locator('.drop-zone')).toBeVisible();
  }
  await page.goForward();
  await expect(heading(page)).toHaveText('Girar PDF');

  // Y desde ahí todo sigue funcionando.
  await openMerge(page);
  await next(page).click();
  await page.getByRole('button', { name: 'Volver a Unir PDF' }).click();
  await expect(page.locator('.merge-list strong')).toHaveText(['a.pdf', 'b.pdf']);
});

test('al recargar mientras se elige, vuelve a la herramienta de la que se venía', async ({ page }) => {
  await openMerge(page);
  await next(page).click();
  await expect(heading(page)).toHaveText('¿Qué quieres hacer con tu PDF?');
  await page.reload();
  await expect(heading(page)).toHaveText('Unir PDF');
});

test('un archivo abierto en la portada también cambia la dirección, y atrás vuelve a la portada', async ({ page }) => {
  const home = '¿Qué necesitas hacer hoy?';
  const note = { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('Hola Perú') };
  await page.goto('/es/?tipo=pdf');
  await page.setInputFiles('input[type=file]', note);
  await expect(page).toHaveURL(/\/contar-palabras\/$/);
  await expect(page.getByLabel('Tu texto')).toHaveValue('Hola Perú');
  await page.goBack();
  await expect(heading(page)).toHaveText(home);
  await expect(page).toHaveURL(/\?tipo=pdf$/);
  await expect(page.getByRole('button', { name: 'PDF 9' })).toHaveAttribute('aria-pressed', 'true');

  await page.setInputFiles('input[type=file]', note);
  await expect(heading(page)).toHaveText('Contar palabras');
  await page.reload();
  await expect(heading(page)).toHaveText('Contar palabras');
  await expect(page.getByLabel('Tu texto')).toHaveValue('');
  await page.goBack();
  await expect(heading(page)).toHaveText(home);
});

test('también se sigue desde un archivo abierto en la portada', async ({ page }) => {
  await openMerge(page, '/es/');
  await next(page).click();
  await page.getByRole('button', { name: 'Ordenar PDF' }).click();
  await expect(page.locator('.organize-row span')).toHaveText(['Página 1', 'Página 2']);
  await page.getByRole('button', { name: 'Volver a Unir PDF' }).click();
  await expect(page.locator('.merge-list strong')).toHaveText(['a.pdf', 'b.pdf']);
});

test('varias imágenes comprimidas pasan juntas a un PDF', async ({ page }) => {
  await page.goto('/es/comprimir-imagenes/');
  await page.setInputFiles('input[type=file]', [await image(page, 'uno.jpg', [80, 60]), await image(page, 'dos.jpg', [60, 80])]);
  await next(page).click();
  await expect(heading(page)).toHaveText('¿Qué quieres hacer con tus imágenes?');
  await page.getByRole('button', { name: 'Imágenes a PDF' }).click();
  await expect(page.locator('.images-name > strong')).toHaveText(['uno-comprimida.jpg', 'dos-comprimida.jpg']);
  await next(page).click();
  await expect(page.getByText('uno-comprimida.pdf')).toBeVisible();
});

test('no se ofrece seguir cuando otra herramienta no podría abrir el resultado', async ({ page }) => {
  await page.goto('/es/separar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100, 200]));
  await page.getByRole('button', { name: 'Elegir todas' }).click();
  await expect(next(page)).toBeVisible();
  await page.getByText('Un PDF por página').click();
  await expect(next(page)).toBeHidden();

  await page.goto('/es/contrasena-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100]));
  await page.getByLabel('Contraseña nueva').fill('clave');
  await expect(page.getByRole('button', { name: 'Proteger y descargar' })).toBeEnabled();
  await expect(next(page)).toBeHidden();

  await page.goto('/es/contrasena-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100], 'clave'));
  await page.getByLabel('Contraseña del PDF').fill('clave');
  await next(page).click();
  await expect(page.getByText('a-sin-contrasena.pdf')).toBeVisible();
});

test('sin conexión, avisa si no puede abrir la otra herramienta y deja volver', async ({ page, context }) => {
  await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
  await context.setOffline(true);
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await next(page).click();
  await page.getByRole('button', { name: 'Comprimir PDF' }).click();
  await expect(page.getByRole('alert')).toHaveText('No se pudo abrir la herramienta. Revisa tu conexión y recarga la página.');
  await page.getByRole('button', { name: 'Volver a Unir PDF' }).click();
  await expect(page.locator('.merge-list strong')).toHaveText(['a.pdf', 'b.pdf']);
});

test('seguir funciona en todos los idiomas', async ({ page }) => {
  for (const locale of locales) {
    await page.goto(mergePdf[locale].path);
    await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
    await page.locator('[data-continue]').click();
    await expect(heading(page)).toHaveText(texts[locale].whatToDo);
    await page.getByRole('button', { name: texts[locale].backTo(mergePdf[locale].name) }).click();
    await expect(heading(page)).toHaveText(mergePdf[locale].name);
  }
});

/** Chromium de pruebas no tiene con qué compartir: se anota lo que se le pediría al teléfono. `answers` son sus respuestas, en orden. */
async function phone(page: Page, answers: string[] = []) {
  await page.addInitScript((names) => {
    const shared: string[][] = [];
    Object.assign(navigator, {
      shared,
      canShare: () => true,
      share: async ({ files }: { files: File[] }) => {
        const name = names.shift();
        if (name) throw new DOMException('', name);
        shared.push(files.map((file) => `${file.name} ${file.type} ${file.size > 0}`));
      },
    });
  }, answers);
  return () => page.evaluate(() => (navigator as unknown as { shared: string[][] }).shared);
}

test('en el celular, el resultado se comparte sin descargarlo', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo aplica a pantallas táctiles');
  const shared = await phone(page);
  const downloads: string[] = [];
  page.on('download', (download) => downloads.push(download.suggestedFilename()));
  const share = page.getByRole('button', { name: 'Compartir' });

  await openMerge(page);
  await share.click();
  await expect.poll(shared).toEqual([['a-unido.pdf application/pdf true']]);
  await expect(page.getByText('PDF unido: 2 páginas')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Descargar otra vez' })).toBeHidden();

  // Varios archivos van sueltos, no en un ZIP.
  await page.goto('/es/separar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100, 200]));
  await page.getByText('Un PDF por página').click();
  await page.getByRole('button', { name: 'Elegir todas' }).click();
  await share.click();
  await expect.poll(shared).toEqual([['a-separado-1.pdf application/pdf true', 'a-separado-2.pdf application/pdf true']]);

  await page.goto('/es/quitar-datos-de-fotos/');
  await page.setInputFiles('input[type=file]', [await image(page, 'uno.jpg', [80, 60]), await image(page, 'dos.png', [60, 80], 'image/png')]);
  await share.click();
  await expect.poll(shared).toEqual([['uno-sin-datos.jpg image/jpeg true', 'dos-sin-datos.png image/png true']]);

  await page.goto('/es/codigo-qr/');
  await expect(share).toBeHidden();
  await page.getByLabel('Tu enlace o texto').fill('hola');
  await share.click();
  await expect.poll(shared).toEqual([['codigo-qr.png image/png true']]);
  expect(downloads).toEqual([]);
});

test('en un celular estrecho, compartir y seguir caben en una fila en cada idioma', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo aplica a pantallas táctiles');
  await phone(page);
  await page.setViewportSize({ width: 320, height: 640 });
  for (const locale of locales) {
    await page.goto(mergePdf[locale].path);
    await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
    const buttons = page.locator('.result-actions button');
    await expect(buttons).toHaveCount(2);
    const [share, next] = [await buttons.nth(0).boundingBox(), await buttons.nth(1).boundingBox()];
    expect(next!.y, locale).toBe(share!.y);
  }
});

test('en el celular, compartir explica qué hacer si no se pudo', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo aplica a pantallas táctiles');
  const shared = await phone(page, ['NotAllowedError', '', 'AbortError', 'NotAllowedError', 'NotAllowedError']);
  const share = page.getByRole('button', { name: 'Compartir' });
  await openMerge(page);

  // Si crear el archivo tardó, el navegador pide otro toque.
  await share.click();
  await expect(page.getByText('Listo. Toca «Compartir» otra vez')).toBeVisible();
  await share.click();
  await expect.poll(shared).toHaveLength(1);
  await expect(page.getByText('Listo. Toca «Compartir» otra vez')).toBeHidden();

  // Cerrar la ventana de compartir no es un error.
  await share.click();
  await expect(page.getByRole('alert')).toBeHidden();

  await share.click();
  await share.click();
  await expect(page.getByRole('alert')).toHaveText('No se pudo compartir. Descárgalo y envíalo desde tus archivos.');
});

test('en la computadora no sale el botón de compartir', async ({ page, isMobile }) => {
  test.skip(isMobile, 'solo aplica a pantallas con ratón');
  await phone(page);
  await openMerge(page);
  await expect(next(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Compartir' })).toBeHidden();
});

test('una captura copiada se pega en las herramientas de imágenes', async ({ page }) => {
  for (const path of ['/es/comprimir-imagenes/', '/es/quitar-datos-de-fotos/', '/es/imagenes-a-pdf/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const capture = await image(page, 'image.png', [80, 60], 'image/png');
    await paste(page.locator('body'), [capture]);
    await expect(page.locator('.images-name > strong')).toHaveText(['image.png']);
    await paste(page.locator('body'), [capture]);
    await expect(page.locator('.images-name > strong')).toHaveText(['image.png', 'image.png']);
  }
  await page.goto('/es/colores-de-una-foto/', { waitUntil: 'networkidle' });
  await paste(page.locator('body'), [await image(page, 'image.png', [80, 60], 'image/png')]);
  await expect(page.locator('.photo-code').first()).toBeVisible();
});

test('en la portada, pegar una imagen pregunta qué hacer con ella', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const capture = await image(page, 'image.png', [80, 60], 'image/png');
  // Lo copiado de Excel trae texto e imagen: en el buscador se quiere el texto.
  await paste(page.getByRole('searchbox'), [capture], 'unir');
  await expect(heading(page)).toHaveText('¿Qué necesitas hacer hoy?');
  await paste(page.locator('body'), [capture]);
  await expect(heading(page)).toHaveText('¿Qué quieres hacer con tu imagen?');
});

test('lo pegado llega solo a la herramienta que se está viendo', async ({ page }) => {
  await page.goto('/es/comprimir-imagenes/');
  await page.setInputFiles('input[type=file]', await image(page, 'uno.jpg', [80, 60]));
  await next(page).click();
  await page.getByRole('button', { name: 'Quitar datos de fotos' }).click();
  await expect(page.locator('.images-name > strong')).toHaveText(['uno-comprimida.jpg']);
  await paste(page.locator('body'), [await image(page, 'image.png', [80, 60], 'image/png')]);
  await expect(page.locator('.images-name > strong')).toHaveText(['uno-comprimida.jpg', 'image.png']);
  await page.goBack();
  await expect(page.locator('.images-name > strong')).toHaveText(['uno.jpg']);
});
