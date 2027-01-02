import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { test } from '../../../e2e/helpers';

const value = '.password-value';

test('genera, cambia con las opciones y copia lo que muestra', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/es/generar-contrasenas/');
  await expect(page.locator(value)).toHaveText(/^\S{16}$/);
  await expect(page.locator(value), 'el traductor no la cambia').toHaveAttribute('translate', 'no');

  const first = await page.locator(value).textContent();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(page.locator(value)).not.toHaveText(first!);

  await page.getByRole('slider', { name: 'Largo' }).fill('24');
  for (const label of ['Mayúsculas', 'Minúsculas', 'Símbolos']) await page.getByLabel(label, { exact: true }).uncheck();
  await expect(page.locator(value)).toHaveText(/^\d{24}$/);

  await page.getByRole('button', { name: 'Copiar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await page.locator(value).textContent());

  await page.getByLabel('Números', { exact: true }).uncheck();
  await expect(page.getByText('Elige al menos un tipo de carácter')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copiar', exact: true })).toBeDisabled();
});

test('la página publicada no trae ninguna contraseña escrita', async () => {
  const html = await readFile('dist/es/generar-contrasenas/index.html', 'utf8');
  expect(html).toMatch(/class="password-value"[^>]*><\/p>/);
});

test('la contraseña más larga no mueve los controles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/es/generar-contrasenas/');
  await expect(page.locator(value)).not.toBeEmpty();
  const before = await page.locator(value).evaluate((element) => element.clientHeight);
  await page.getByRole('slider', { name: 'Largo' }).fill('64');
  await expect(page.locator(value)).toHaveText(/^\S{64}$/);
  expect(await page.locator(value).evaluate((element) => element.clientHeight)).toBe(before);
});

test('el medidor cambia con las opciones, sin mover los controles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  const meter = page.locator('.password-meter');
  const width = () => meter.locator('rect').evaluate((bar) => Number.parseInt(bar.getAttribute('width')!));
  await expect(meter).toContainText('Fuerte');
  await expect(meter).toContainText('más que la edad del universo');
  const height = await meter.evaluate((element) => element.clientHeight);
  const strong = await width();

  await page.getByRole('slider', { name: 'Largo' }).fill('12');
  await expect(meter).toContainText('Aceptable');
  await expect(meter).toContainText(/\d años/);
  expect(await meter.evaluate((element) => element.clientHeight)).toBe(height);

  await page.getByRole('slider', { name: 'Largo' }).fill('8');
  await expect(meter).toContainText('Débil');
  await expect(meter).toContainText(/\d minutos/);
  expect(await meter.evaluate((element) => element.clientHeight)).toBe(height);
  expect(await width()).toBeLessThan(strong);
});

test('los botones cambian el largo de uno en uno, sin pasar los límites', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  const length = page.getByRole('slider', { name: 'Largo' });
  const less = page.getByRole('button', { name: 'Largo: uno menos' });
  const more = page.getByRole('button', { name: 'Largo: uno más' });
  await length.fill('22');
  await more.click();
  await expect(length).toHaveValue('23');
  await expect(page.locator(value)).toHaveText(/^\S{23}$/);
  await length.fill('9');
  await less.click();
  await expect(page.locator(value)).toHaveText(/^\S{8}$/);
  await expect(less).toBeDisabled();
  await length.fill('64');
  await expect(more).toBeDisabled();
});

test('respeta los mínimos y no deja pedir más de lo que cabe', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByRole('slider', { name: 'Largo' }).fill('8');
  const more = page.getByRole('button', { name: 'Mínimo de números: uno más' });
  for (let i = 0; i < 4; i++) await more.click();
  await expect(more).toBeDisabled();
  await expect(page.locator(value)).toHaveText(/^(?=(\D*\d){5}\D*$)\S{8}$/);
  await page.getByLabel('Símbolos', { exact: true }).uncheck();
  await expect(page.getByText('Mínimo de símbolos')).toHaveCount(0);
  await expect(more).toBeEnabled();
});

const historyBox = 'Guardar historial en este navegador';

test('el historial empieza apagado y no guarda nada hasta activarlo', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await expect(page.getByLabel(historyBox)).not.toBeChecked();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(page.locator('.password-history li')).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('makits-password-history'))).toBeNull();
});

test('el historial guarda las usadas, ocultas, y se puede borrar o desactivar', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByLabel(historyBox).check();
  const rows = page.locator('.password-history li');
  await page.getByRole('slider', { name: 'Largo' }).fill('20');
  await expect(rows).toHaveCount(0);
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  const latest = (await page.locator(value).textContent())!;
  await expect(rows).toHaveCount(2);

  await page.reload();
  await expect(rows).toHaveCount(2);
  await expect(page.locator('.password-history')).not.toContainText(latest);
  await rows.first().getByRole('button', { name: 'Mostrar contraseña' }).click();
  await expect(rows.first()).toContainText(latest);

  await page.getByRole('button', { name: 'Borrar historial' }).click();
  await page.getByRole('button', { name: 'Toca otra vez para borrar' }).click();
  await expect(rows).toHaveCount(0);

  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(rows).toHaveCount(1);
  await page.getByLabel(historyBox).uncheck();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(rows).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('makits-password-history'))).toBe('{"enabled":false,"items":[]}');
});

test('del historial se copia o se borra una sola, y copiar dos veces no la repite', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByLabel(historyBox).check();
  const rows = page.locator('.password-history li');
  const first = (await page.locator(value).textContent())!;
  await page.getByRole('button', { name: 'Copiar', exact: true }).click();
  await page.getByRole('button', { name: 'Copiado' }).click();
  await expect(rows).toHaveCount(1);
  await page.getByRole('button', { name: 'Generar otra' }).click();
  const second = (await page.locator(value).textContent())!;
  await expect(rows).toHaveCount(2);

  await rows.nth(1).getByRole('button', { name: 'Copiar contraseña' }).click();
  await expect(page.getByText('Contraseña copiada')).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(first);
  await rows.nth(1).getByRole('button', { name: 'Borrar contraseña' }).click();
  await expect(rows).toHaveCount(1);
  await rows.getByRole('button', { name: 'Mostrar contraseña' }).click();
  await expect(rows).toContainText(second);
});

test('genera frases con palabras del idioma y recuerda cómo se pidieron', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Frase' }).check();
  await expect(page.getByRole('heading', { name: 'Tu frase' })).toBeVisible();
  await expect(page.locator(value)).toHaveText(/^([A-Z][a-z]+\d?-){6}[A-Z][a-z]+\d?$/);
  await expect(page.locator('.password-meter')).toContainText('Fuerte');

  await page.getByRole('slider', { name: 'Palabras' }).fill('4');
  await page.getByRole('radio', { name: 'Espacio' }).check();
  await page.getByLabel('Mayúsculas al inicio').uncheck();
  await page.getByLabel('Un número').uncheck();
  await expect(page.locator(value)).toHaveText(/^[a-z]+( [a-z]+){3}$/);
  await expect(page.locator('.password-meter')).toContainText('Débil: agrega palabras');

  await page.reload();
  await expect(page.locator(value)).toHaveText(/^[a-z]+( [a-z]+){3}$/);
  // Las opciones de la contraseña siguen como estaban.
  await page.getByRole('radio', { name: 'Contraseña' }).check();
  await expect(page.locator(value)).toHaveText(/^\S{16}$/);
});

test('en una frase, algunas letras pasan a símbolos y se recuerda', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Frase' }).check();
  await expect(page.getByLabel('Símbolos por letras')).not.toBeChecked();
  await page.getByLabel('Símbolos por letras').check();
  await expect(page.locator(value)).toHaveText(/[@!$]/);
  await expect(page.locator(value)).toHaveText(/^([A-Z][a-z0-9@!$]+-){6}[A-Z][a-z0-9@!$]+$/);
  await page.reload();
  await expect(page.locator(value)).toHaveText(/[@!$]/);
});

test('dos toques seguidos dan otra frase cada vez, aunque hubiera texto seleccionado', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Frase' }).check();
  const button = page.getByRole('button', { name: 'Generar otra' });
  const seen = new Set<string | null>();
  for (let i = 0; i < 5; i++) {
    await page.locator(value).selectText();
    await button.dblclick();
    seen.add(await page.locator(value).textContent());
    expect(await page.evaluate(() => String(getSelection()))).toBe('');
  }
  expect(seen.size).toBe(5);
  // Safari solo entiende el nombre con prefijo: sin él, el doble toque selecciona texto.
  const css = await page.evaluate(() => [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).map((rule) => rule.cssText).join());
  expect(css).toMatch(/button[^{]*\{[^}]*user-select: none/);
});

test('la frase más larga no mueve los controles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/fr/generateur-mots-de-passe/', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'Phrase' }).check();
  const height = () => page.locator(value).evaluate((element) => element.clientHeight);
  await page.getByLabel('Symboles à la place de lettres').check();
  const before = await height();
  await page.getByRole('slider', { name: 'Mots' }).fill('8');
  for (let i = 0; i < 10; i++) {
    await page.getByRole('button', { name: 'En générer un autre' }).click();
    expect(await height()).toBe(before);
  }
});

test('genera un PIN, lo copia y explica dónde usarlo', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: 'PIN' }).check();
  await expect(page.locator(value)).toHaveText(/^\d{6}$/);
  await expect(page.getByText('Hay 999,980 PIN posibles')).toBeVisible();
  await expect(page.getByText('Un PIN solo protege donde se bloquea')).toBeVisible();
  await page.getByRole('slider', { name: 'Cifras' }).fill('4');
  await expect(page.locator(value)).toHaveText(/^\d{4}$/);
  await page.getByRole('button', { name: 'Generar otro' }).click();
  await page.getByRole('button', { name: 'Copiar', exact: true }).click();
  await expect(page.getByText('PIN copiado')).toBeAttached();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await page.locator(value).textContent());
});

test('la contraseña que se quita del historial se va hacia la izquierda', async ({ page }) => {
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByLabel(historyBox).check();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  const rows = page.locator('.password-history ul:not([inert]) li');
  await expect(rows).toHaveCount(2);
  const place = (await rows.first().boundingBox())!;

  await rows.first().getByRole('button', { name: 'Borrar contraseña' }).click();
  // Se quita al momento; lo que se va es una copia, que empieza donde estaba y solo se mueve a la izquierda.
  const ghost = page.locator('.password-history ul[inert] li');
  await expect(rows).toHaveCount(1);
  const leaving = (await ghost.boundingBox())!;
  expect(leaving.x).toBeLessThanOrEqual(place.x);
  expect(Math.abs(leaving.y - place.y)).toBeLessThan(2);
  await expect(ghost).toHaveCount(0);
});
