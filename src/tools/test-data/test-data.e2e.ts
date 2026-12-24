import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import { test } from '../../../e2e/helpers';

const open = (page: Page) => page.goto('/datos-de-prueba/', { waitUntil: 'networkidle' });

async function download(page: Page, name: string) {
  const event = page.waitForEvent('download');
  await page.getByRole('button', { name }).click();
  const file = await event;
  return { name: file.suggestedFilename(), text: await readFile(await file.path(), 'utf8') };
}

test('la tabla y el archivo tienen tantas personas como se piden', async ({ page }) => {
  await open(page);
  const amount = page.getByLabel('Cantidad de personas');
  const rows = page.locator('.data-preview tbody tr');
  await expect(rows).toHaveCount(10);
  await amount.fill('1000');
  await expect(rows).toHaveCount(1000);
  await amount.fill('250');
  await expect(rows).toHaveCount(250);
  await expect(page.getByText('250 personas en total. Desplázate dentro del cuadro')).toBeVisible();
  // Al llegar a la última fila, los nombres de las columnas siguen arriba del cuadro.
  const gap = await page.locator('.data-preview').evaluate((box) => {
    box.scrollTop = box.scrollHeight;
    return box.querySelector('th')!.getBoundingClientRect().top - box.getBoundingClientRect().top;
  });
  expect(gap).toBeLessThan(5);
  const file = await download(page, 'Descargar CSV');
  expect(file.name).toBe('datos-de-prueba.csv');
  const lines = file.text.split('\r\n');
  expect(lines[0]).toBe('\uFEFFnombres,apellidos,correo,celular,dni');
  expect(lines).toHaveLength(251);
});

test('la cantidad se elige de un toque o se escribe', async ({ page }) => {
  await open(page);
  const amount = page.getByLabel('Cantidad de personas');
  const rows = page.locator('.data-preview tbody tr');
  await expect(page.getByRole('radio', { name: '10', exact: true })).toBeChecked();
  await page.getByRole('radio', { name: '100', exact: true }).check();
  await expect(amount).toHaveValue('100');
  await expect(rows).toHaveCount(100);
  await amount.fill('37');
  await expect(rows).toHaveCount(37);
  await expect(page.getByRole('group', { name: 'Cantidades rápidas' }).getByRole('radio', { checked: true })).toHaveCount(0);
  await page.getByRole('radio', { name: '1000' }).or(page.getByRole('radio', { name: '1,000' })).check();
  await expect(rows).toHaveCount(1000);
});

test('elegir datos cambia las columnas sin cambiar las personas', async ({ page }) => {
  await open(page);
  const firstName = page.locator('.data-preview tbody tr').first().locator('td').first();
  const before = await firstName.textContent();
  await page.getByLabel('Correo').uncheck();
  await page.getByLabel('Ciudad').check();
  await expect(page.locator('.data-preview th')).toHaveText(['Nombres', 'Apellidos', 'Celular', 'DNI', 'Ciudad']);
  await expect(firstName).toHaveText(before!);

  await page.getByLabel('JSON').check();
  const rows = JSON.parse((await download(page, 'Descargar JSON')).text);
  expect(rows).toHaveLength(10);
  expect(Object.keys(rows[0])).toEqual(['nombres', 'apellidos', 'celular', 'dni', 'ciudad']);
  expect(rows[0].nombres).toBe(before);
});

test('dirección, empresa, precio, estado y UUID salen en el idioma de la página', async ({ page }) => {
  await page.goto('/en/test-data/', { waitUntil: 'networkidle' });
  for (const label of ['First name', 'Last name', 'Email', 'Phone', 'SSN']) await page.getByLabel(label).uncheck();
  for (const label of ['Address', 'Company', 'Price', 'Status', 'UUID']) await page.getByLabel(label).check();
  await expect(page.locator('.data-preview th')).toHaveText(['Address', 'Company', 'Price', 'Status', 'UUID']);
  const cells = page.locator('.data-preview tbody tr').first().locator('td');
  await expect(cells).toHaveText([/^\d+ \w/, / & .* LLC$/, /^\d+\.\d{2}$/, /^(active|inactive|pending)$/, /^[\da-f-]{36}$/]);
});

test('el país cambia las personas y el nombre de su documento, y se recuerda', async ({ page }) => {
  await open(page);
  await page.getByLabel('País: Perú').click();
  await page.getByRole('button', { name: 'Brasil' }).click();
  await expect(page.getByRole('button', { name: 'Brasil' })).toBeHidden();
  await expect(page.getByLabel('País: Brasil')).toBeFocused();
  await expect(page.locator('.data-preview th').last()).toHaveText('CPF');
  await expect(page.locator('.data-preview tbody tr').first().locator('td').last()).toHaveText(/^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
  const file = await download(page, 'Descargar CSV');
  expect(file.text.split('\r\n')[0]).toBe('\uFEFFnombres,apellidos,correo,celular,cpf');
  await page.reload();
  await expect(page.getByLabel('País: Brasil')).toBeVisible();
});

test('la lista de países se usa con teclado y se cierra sola', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 560 });
  await open(page);
  const picker = page.locator('.data-options .picker');
  const list = picker.getByRole('list');
  await picker.locator('summary').focus();
  await page.keyboard.press('ArrowDown');
  await expect(picker.getByRole('button', { name: 'Perú' })).toBeFocused();
  await expect(list).toBeInViewport({ ratio: 0.95 });
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(picker.locator('summary')).toBeFocused();
  await picker.locator('summary').press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(list).toBeHidden();
  await expect(page.getByLabel('País: México')).toBeFocused();
  await picker.locator('summary').click();
  await expect(list).toBeVisible();
  await page.getByRole('heading', { name: 'Datos de prueba' }).click();
  await expect(list).toBeHidden();
});

test('sin haber elegido país, cada idioma empieza con el suyo', async ({ page }) => {
  for (const [path, country] of [['/en/test-data/', 'United States'], ['/pt/dados-de-teste/', 'Brasil'], ['/de/testdaten/', 'Deutschland']] as const) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('.data-options .picker summary')).toHaveText(country);
  }
});

test('copia lo mismo que muestra', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await open(page);
  await page.getByLabel('Script SQL').check();
  await page.getByRole('button', { name: 'Copiar' }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(await page.locator('.data-preview pre').textContent());

  await page.getByRole('button', { name: 'Generar otros' }).click();
  await expect(page.getByRole('button', { name: 'Copiar' })).toBeVisible();
  await expect(page.locator('.data-preview pre')).not.toHaveText(copied);
});

test('el script SQL puede crear la tabla o solo agregar los datos', async ({ page }) => {
  await open(page);
  await page.getByLabel('Script SQL').check();
  const script = await download(page, 'Descargar script SQL');
  expect(script.name).toBe('datos-de-prueba.sql');
  expect(script.text).toMatch(/^CREATE TABLE personas \([^;]+\);\n\nINSERT INTO personas /);
  await page.getByLabel('Crear también la tabla').uncheck();
  expect((await download(page, 'Descargar script SQL')).text).toMatch(/^INSERT INTO personas /);
});

test('explica qué corregir si falta algo', async ({ page }) => {
  await open(page);
  const amount = page.getByLabel('Cantidad de personas');
  for (const value of ['', '0', '1001', '2.5']) {
    await amount.fill(value);
    await expect(page.getByText('Escribe un número entero de 1 a')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Descargar CSV' })).toBeDisabled();
  }
  await amount.fill('1000');
  await expect(page.getByRole('button', { name: 'Descargar CSV' })).toBeEnabled();

  for (const label of ['Nombres', 'Apellidos', 'Correo', 'Celular', 'DNI']) await page.getByLabel(label).uncheck();
  await expect(page.getByText('Elige al menos un dato')).toBeVisible();
});
