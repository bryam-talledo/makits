import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { PDFDocument } from '@cantoo/pdf-lib';
import { pdf, test, widthsOf } from '../../../e2e/helpers';

const input = 'input[type=file]';

test('pone una contraseña, y con ella se puede quitar', async ({ page }) => {
  await page.goto('/es/contrasena-pdf/');
  await page.setInputFiles(input, await pdf('contrato.pdf', [100, 200]));
  const protect = page.getByRole('button', { name: 'Proteger y descargar' });
  await expect(protect).toBeDisabled();
  await page.getByLabel('Contraseña nueva').fill('cláve 1');
  let event = page.waitForEvent('download');
  await protect.click();
  expect((await event).suggestedFilename()).toBe('contrato-protegido.pdf');
  await expect(protect).toHaveClass(/is-arrived/);
  await expect(protect).not.toHaveClass(/is-arrived/);
  const buffer = await readFile(await (await event).path());
  await expect(PDFDocument.load(buffer)).rejects.toThrow(/encrypted/);

  await page.setInputFiles(input, { name: 'contrato.pdf', mimeType: 'application/pdf', buffer });
  await page.getByLabel('Contraseña del PDF').fill('otra');
  const unlock = page.getByRole('button', { name: 'Quitar contraseña y descargar' });
  await unlock.click();
  await expect(page.getByRole('alert')).toHaveText('Esa no es la contraseña de este PDF.');
  await expect(page.getByLabel('Contraseña del PDF')).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel('Contraseña del PDF').fill('cláve 1');
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByLabel('Contraseña del PDF')).not.toHaveAttribute('aria-invalid');
  event = page.waitForEvent('download');
  await unlock.click();
  expect((await event).suggestedFilename()).toBe('contrato-sin-contrasena.pdf');
  expect(await widthsOf(await event)).toEqual([100, 200]);
});

test('la contraseña solo se ve si se pide', async ({ page }) => {
  await page.goto('/es/contrasena-pdf/');
  await page.setInputFiles(input, await pdf('a.pdf', [100]));
  const field = page.getByLabel('Contraseña nueva');
  await expect(field).toHaveAttribute('type', 'password');
  await page.getByLabel('Mostrar la contraseña').check();
  await expect(field).toHaveAttribute('type', 'text');
});

test('las demás herramientas dicen cómo quitarla', async ({ page }) => {
  await page.goto('/es/girar-pdf/');
  await page.setInputFiles(input, await pdf('privado.pdf', [100], 'clave'));
  await expect(page.getByRole('alert')).toContainText('Quítasela antes con la herramienta «Contraseña de PDF»');
});
