import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { test } from '../../../e2e/helpers';
import { PDFDocument } from '@cantoo/pdf-lib';

const SAMPLE = '# Plan\n\nHola **mundo**.\n\n- [x] uno\n- [ ] dos\n\n| a | b |\n| - | -: |\n| 1 | 2 |\n';
const open = async (page: Page, text = SAMPLE) => {
  await page.goto('/es/convertir-markdown/', { waitUntil: 'networkidle' });
  await page.getByLabel('Tu Markdown').fill(text);
};
const preview = (page: Page) => page.getByRole('region', { name: 'Vista previa' });

test('muestra el documento mientras se escribe y lo pasa a HTML y a texto', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  await expect(preview(page).getByRole('heading', { name: 'Plan' })).toBeVisible();
  await expect(preview(page).locator('strong')).toHaveText('mundo');
  await expect(preview(page).getByRole('checkbox').first()).toBeChecked();
  await expect(preview(page).locator('td').last()).toHaveCSS('text-align', /right/);

  await page.getByLabel('HTML').check();
  await page.getByRole('button', { name: 'Copiar resultado' }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('<h1>Plan</h1>\n<p>Hola <strong>mundo</strong>.</p>');
  let event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar resultado' }).click();
  let file = await event;
  expect(file.suggestedFilename()).toBe('markdown-convertido.html');
  expect(await readFile(await file.path(), 'utf8')).toContain('<title>Plan</title>');

  await page.getByRole('radio', { name: 'Texto sin formato' }).check();
  await expect(page.getByRole('textbox', { name: 'Texto sin formato' })).toHaveValue('Plan\n\nHola mundo.\n\n- [x] uno\n- [ ] dos\n\na\tb\n1\t2');
  event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar resultado' }).click();
  file = await event;
  expect(file.suggestedFilename()).toBe('markdown-convertido.txt');

  await page.getByRole('button', { name: 'Borrar texto' }).click();
  await expect(page.getByLabel('Tu Markdown')).toBeFocused();
  await expect(page.getByRole('button', { name: 'Copiar resultado' })).toBeDisabled();
});

test('el PDF lleva solo el documento, en claro, y el nombre del archivo', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.addInitScript(() => {
    window.print = () => {
      document.documentElement.dataset.printed = document.title;
      dispatchEvent(new Event('afterprint'));
    };
  });
  await page.goto('/es/convertir-markdown/', { waitUntil: 'networkidle' });
  const text = `# Informe\n\n${'Un párrafo del informe.\n\n'.repeat(120)}`;
  await page.setInputFiles('input[type=file]', { name: 'informe.md', mimeType: 'text/markdown', buffer: Buffer.from(text) });
  await expect(page.getByLabel('Tu Markdown')).toHaveValue(text);
  const title = await page.title();
  await page.getByRole('button', { name: 'Guardar como PDF' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-printed', 'informe-convertido');
  expect(await page.title()).toBe(title);

  await page.emulateMedia({ media: 'print', colorScheme: 'dark' });
  for (const selector of ['.site-header', '.site-footer', '.tool-title', '.markdown .split-side', '.markdown-result .split-head', '.markdown-result .split-tools', '.markdown-views', '.help']) {
    await expect(page.locator(selector).first()).toBeHidden();
  }
  await expect(preview(page)).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expect(preview(page)).toHaveCSS('color', 'rgb(0, 0, 0)');
  // Un documento largo ocupa varias hojas: no se corta en la primera.
  const pdf = await PDFDocument.load(await page.pdf({ preferCSSPageSize: true }));
  expect(pdf.getPageCount()).toBeGreaterThan(3);
});

test('el código del texto no se ejecuta y los enlaces abren otra pestaña', async ({ page }) => {
  await open(page, '<img src=x onerror="document.title=1">\n\n[malo](javascript:document.title=1) [bueno](https://example.com)');
  await expect(preview(page)).toContainText('<img src=x onerror="document.title=1">');
  await expect(preview(page).locator('img')).toHaveCount(0);
  await expect(preview(page).getByText('malo')).not.toHaveAttribute('href');
  await expect(preview(page).getByRole('link', { name: 'bueno' })).toHaveAttribute('target', '_blank');
});

test('avisa si el archivo no es de texto y no guarda lo escrito', async ({ page }) => {
  await open(page, 'secreto');
  await page.setInputFiles('input[type=file]', { name: 'a.md', mimeType: 'text/markdown', buffer: Buffer.from([0, 1, 2]) });
  await expect(page.getByRole('alert')).toHaveText('Ese archivo no es de texto. Elige uno .md o .txt.');
  await expect(page.getByLabel('Tu Markdown')).toHaveValue('secreto');
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain('secreto');
});
