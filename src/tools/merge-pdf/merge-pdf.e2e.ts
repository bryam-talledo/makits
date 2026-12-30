import { expect } from '@playwright/test';
import { drop, formPdf, pdf, test, widthsOf } from '../../../e2e/helpers';

const picker = 'input[type=file]';

test('une en el orden elegido y descarga el resultado', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  await page.setInputFiles(picker, [await pdf('a.pdf', [101, 102]), await pdf('b.pdf', [201]), await pdf('c.pdf', [301])]);
  await expect(page.getByText('El PDF final tendrá 4 páginas')).toBeVisible();

  await page.getByRole('button', { name: 'Subir c.pdf' }).click();
  await expect(page.getByRole('button', { name: 'Subir c.pdf' })).toBeFocused();
  await page.getByRole('button', { name: 'Subir c.pdf' }).click();
  await page.getByRole('button', { name: 'Quitar b.pdf' }).click();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  expect((await download).suggestedFilename()).toBe('c-unido.pdf');
  expect(await widthsOf(await download)).toEqual([301, 101, 102]);
  await expect(page.getByText('PDF unido: 3 páginas')).toBeVisible();
});

test('se puede reordenar arrastrando y soltar archivos', async ({ page, isMobile }) => {
  test.skip(isMobile, 'arrastrar es para ratón; en móvil están los botones');
  await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
  await drop(page.locator('.merge'), [await pdf('a.pdf', [100]), await pdf('b.pdf', [200]), await pdf('c.pdf', [300])]);
  await expect(page.getByText('El PDF final tendrá 3 páginas')).toBeVisible();

  const rows = page.locator('.merge-list li');
  await rows.nth(2).dragTo(rows.nth(0));
  await expect(rows.locator('strong')).toHaveText(['c.pdf', 'a.pdf', 'b.pdf']);
});

test('con el dedo se arrastra desde los puntitos', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'con ratón se arrastra desde toda la fila');
  await page.goto('/es/unir-pdf/');
  await page.setInputFiles(picker, [await pdf('a.pdf', [100]), await pdf('b.pdf', [200]), await pdf('c.pdf', [300])]);
  await expect(page.getByText('El PDF final tendrá 3 páginas')).toBeVisible();

  const grips = page.locator('.merge-list .drag-grip');
  await grips.nth(2).scrollIntoViewIfNeeded();
  const from = (await grips.nth(2).boundingBox())!;
  const to = (await grips.nth(0).boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', y?: number) =>
    touch.send('Input.dispatchTouchEvent', { type, touchPoints: y === undefined ? [] : [{ x: from.x + from.width / 2, y }] });
  const start = from.y + from.height / 2;
  const end = to.y + to.height / 2;
  await send('touchStart', start);
  for (let step = 1; step <= 12; step++) {
    await send('touchMove', start + ((end - start) * step) / 12);
    await page.waitForTimeout(50);
  }
  await send('touchEnd');
  await expect(page.locator('.merge-list strong')).toHaveText(['c.pdf', 'a.pdf', 'b.pdf']);
});

test('explica los archivos con problemas y deja unir el resto', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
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
  await page.goto('/es/unir-pdf/');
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

test('añade más PDF, deja fuera lo que no lo es y pide al menos dos', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  const photo = { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('x') };
  await page.setInputFiles(picker, photo);
  await expect(page.getByRole('alert')).toHaveText('Aquí solo se pueden unir archivos PDF.');
  await page.setInputFiles(picker, [await pdf('a.pdf', [100]), photo]);
  await expect(page.getByRole('alert')).toHaveText('Se añadieron solo los PDF. 1 archivo quedó fuera.');
  const merge = page.getByRole('button', { name: 'Unir y descargar' });
  await expect(page.getByText('Añade al menos otro PDF.')).toBeVisible();
  await expect(merge).toBeDisabled();

  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Añadir PDF' }).click();
  await (await chooser).setFiles(await formPdf('ficha.pdf'));
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.locator('.merge-list li').nth(1)).toContainText('Tiene campos rellenables');
  await expect(merge).toBeEnabled();
});

test('el recuadro sigue a la vista con archivos: igual de ancho, más bajo y con la barra de páginas tras la lista', async ({ page, isMobile }) => {
  await page.goto('/es/unir-pdf/', { waitUntil: 'networkidle' });
  const zone = page.locator('.drop-zone');
  const empty = (await zone.boundingBox())!;
  await page.setInputFiles(picker, [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByText('El PDF final tendrá 2 páginas')).toBeVisible();

  const small = (await zone.boundingBox())!;
  expect(small.width).toBe(empty.width);
  expect(small.height).toBeLessThan(empty.height / 2);
  const list = (await page.locator('.merge-list').boundingBox())!;
  const bar = (await page.locator('.roll').boundingBox())!;
  expect(list.y).toBeGreaterThan(small.y + small.height);
  expect(bar.y).toBeGreaterThan(list.y + list.height);
  // El recuadro es el único botón para añadir.
  await expect(page.getByRole('button', { name: 'Añadir PDF' })).toHaveCount(1);

  if (isMobile) return;
  await drop(zone, [await pdf('c.pdf', [300])]);
  await expect(page.locator('.merge-list strong')).toHaveText(['a.pdf', 'b.pdf', 'c.pdf']);
});

test('se puede descargar otra vez, hasta que la lista cambia', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  await page.setInputFiles(picker, [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  let download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  await download;
  download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar otra vez' }).click();
  expect((await download).suggestedFilename()).toBe('a-unido.pdf');
  expect(await widthsOf(await download)).toEqual([100, 200]);

  await page.getByRole('button', { name: 'Bajar a.pdf' }).click();
  await expect(page.getByText('PDF unido')).toHaveCount(0);
});

test('la cara del recuadro anima a soltar, y al unir las hojas se apilan y se van solas', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  const data = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(['x'], 'a.pdf', { type: 'application/pdf' }));
    return transfer;
  });
  await page.dispatchEvent('.drop-zone', 'dragover', { dataTransfer: data });
  await expect(page.locator('.drop-mouth')).toBeVisible();

  const zone = (await page.locator('.drop-zone').boundingBox())!;
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  // El recuadro no se achica de golpe: una copia suya sigue ahí, del mismo alto, mientras come.
  expect((await page.locator('.drop-gulp').boundingBox())!.height).toBeCloseTo(zone.height, 0);
  await expect(page.locator('.drop-gulp')).toHaveCount(0);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Unir y descargar' }).click();
  await download;
  await expect(page.locator('.stack-up span')).toHaveCount(2);
  await expect(page.locator('.stack-up')).toHaveCount(0);
});
