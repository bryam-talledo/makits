import { expect, test } from '@playwright/test';
import { pdf, widthsOf } from '../../../e2e/helpers';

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
