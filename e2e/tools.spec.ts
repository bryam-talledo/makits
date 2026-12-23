import { expect, test } from '@playwright/test';
import { pdf, widthsOf } from './helpers';

const picker = 'input[type=file]';

test('une en el orden elegido y descarga el resultado', async ({ page }) => {
  await page.goto('/unir-pdf/');
  await page.setInputFiles(picker, [await pdf('a.pdf', [101, 102]), await pdf('b.pdf', [201]), await pdf('c.pdf', [301])]);
  await expect(page.getByText('El PDF final tendrá 4 páginas')).toBeVisible();

  await page.getByRole('button', { name: 'Subir c.pdf' }).click();
  await expect(page.getByRole('button', { name: 'Subir c.pdf' })).toBeFocused();
  await page.getByRole('button', { name: 'Subir c.pdf' }).click();
  await page.getByRole('button', { name: 'Quitar b.pdf' }).click();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  expect((await download).suggestedFilename()).toBe('pdf-unido.pdf');
  expect(await widthsOf(await download)).toEqual([301, 101, 102]);
  await expect(page.getByText('PDF unido: 3 páginas')).toBeVisible();
});

test('se puede reordenar arrastrando y soltar archivos', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrastrar es para ratón; en móvil están los botones');
  await page.goto('/unir-pdf/', { waitUntil: 'networkidle' });
  const files = [await pdf('a.pdf', [100]), await pdf('b.pdf', [200]), await pdf('c.pdf', [300])];
  const transfer = await page.evaluateHandle((data) => {
    const transfer = new DataTransfer();
    for (const { name, bytes } of data) {
      transfer.items.add(new File([new Uint8Array(bytes)], name, { type: 'application/pdf' }));
    }
    return transfer;
  }, files.map(({ name, buffer }) => ({ name, bytes: [...buffer] })));
  await page.locator('.merge').dispatchEvent('drop', { dataTransfer: transfer });
  await expect(page.getByText('El PDF final tendrá 3 páginas')).toBeVisible();

  const rows = page.locator('.merge-list li');
  await rows.nth(2).dragTo(rows.nth(0));
  await expect(rows.locator('strong')).toHaveText(['c.pdf', 'a.pdf', 'b.pdf']);
});

test('explica los archivos con problemas y deja unir el resto', async ({ page }) => {
  await page.goto('/unir-pdf/');
  await page.setInputFiles(picker, [
    await pdf('a.pdf', [100]),
    await pdf('privado.pdf', [100], 'clave'),
    { name: 'roto.pdf', mimeType: 'application/pdf', buffer: Buffer.from('no soy un pdf') },
    await pdf('b.pdf', [200]),
  ]);
  await expect(page.getByText('Está protegido con contraseña')).toBeVisible();
  await expect(page.getByText('No se pudo leer. Comprueba')).toBeVisible();
  const merge = page.getByRole('button', { name: 'Unir y descargar' });
  await expect(merge).toBeDisabled();
  await page.getByRole('button', { name: 'Quitar privado.pdf' }).click();
  await page.getByRole('button', { name: 'Quitar roto.pdf' }).click();
  await expect(merge).toBeEnabled();
});

test('se puede cancelar y volver a unir', async ({ page }) => {
  await page.goto('/unir-pdf/');
  const big = await pdf('grande.pdf', Array.from({ length: 4000 }, () => 300));
  await page.setInputFiles(picker, [big, { ...big, name: 'otro.pdf' }]);
  const merge = page.getByRole('button', { name: 'Unir y descargar' });
  await expect(merge).toBeEnabled({ timeout: 20_000 });
  await merge.click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(merge).toBeEnabled();
  await expect(page.getByText('PDF unido')).toHaveCount(0);
  const download = page.waitForEvent('download');
  await merge.click();
  await download;
});

test('desde la portada, abrir PDF lleva a unirlos', async ({ page }) => {
  await page.goto('/');
  await page.setInputFiles(picker, [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByRole('heading', { name: 'Unir PDF' })).toBeVisible();
  await expect(page.getByText('El PDF final tendrá 2 páginas')).toBeVisible();
});

test('desde la portada, abrir un .txt lleva al contador', async ({ page }) => {
  await page.goto('/');
  await page.setInputFiles(picker, { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('Hola Perú') });
  await expect(page.getByLabel('Tu texto')).toHaveValue('Hola Perú');
  await expect(page.locator('.counter-main dd')).toHaveText('2');
});

test('el botón de la portada lleva al listado', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('link', { name: 'Ver herramientas' }).click();
  await expect(page).toHaveURL(/#herramientas$/);
  const heading = page.getByRole('heading', { name: 'Herramientas' });
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeLessThan(80);

  // Filtrar no debe mover la página bajo el cursor.
  const before = (await heading.boundingBox())!.y;
  await page.getByRole('button', { name: 'PDF 1' }).click();
  await expect(page.locator('.catalog dd')).toHaveCount(1);
  expect(Math.abs((await heading.boundingBox())!.y - before)).toBeLessThan(2);
});

test('los filtros por tipo se conservan al volver atrás', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator('.catalog dd')).toHaveCount(3);
  await page.getByRole('button', { name: 'PDF 1' }).click();
  await expect(page.locator('.catalog dd')).toHaveCount(1);
  await expect(page).toHaveURL(/tipo=pdf/);

  await page.getByRole('link', { name: 'Unir PDF' }).click();
  await expect(page).toHaveURL(/unir-pdf/);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'PDF 1' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.catalog dd')).toHaveCount(1);

  await page.getByRole('button', { name: 'Todas 3' }).click();
  await expect(page.locator('.catalog dd')).toHaveCount(3);
  await expect(page).not.toHaveURL(/tipo=/);
});

test('el buscador se combina con el filtro y ofrece salida si no hay resultados', async ({ page }) => {
  await page.goto('/?tipo=pdf', { waitUntil: 'networkidle' });
  const search = page.getByRole('searchbox');
  await search.fill('caracteres');
  await expect(page.getByText('No encontramos «caracteres» en PDF.')).toBeVisible();
  await page.getByRole('button', { name: 'Ver todas las herramientas' }).click();
  await expect(page.locator('.catalog dd')).toHaveCount(3);
  await expect(search).toBeFocused();

  await search.fill('contar caracteres');
  await expect(page.locator('.catalog dd')).toHaveCount(1);
  await search.press('Enter');
  await expect(page).toHaveURL(/contar-palabras/);
});

test('desde una herramienta se vuelve al listado', async ({ page }) => {
  await page.goto('/contar-palabras/');
  await page.getByRole('link', { name: 'Volver a las herramientas' }).click();
  await expect(page.getByRole('heading', { name: 'Herramientas' })).toBeInViewport();
});

test('ninguna página se desborda a lo ancho', async ({ page }) => {
  for (const path of ['/', '/unir-pdf/', '/contar-palabras/', '/datos-de-prueba/']) {
    await page.goto(path);
    if (path === '/unir-pdf/') {
      await page.setInputFiles(picker, [await pdf(`${'nombre-larguisimo'.repeat(8)}.pdf`, [100]), await pdf('b.pdf', [1])]);
      await expect(page.locator('.merge-list li')).toHaveCount(2);
    }
    for (const width of [320, page.viewportSize()!.width]) {
      await page.setViewportSize({ width, height: 800 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  }
});
