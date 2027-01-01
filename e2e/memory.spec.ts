import { expect, type Page } from '@playwright/test';
import { openMenu, pagesIn, pdf, test } from './helpers';

// «Elegir con el dedo» solo se usa con pantalla táctil: así también se prueba en escritorio.
test.use({ hasTouch: true });

test('cada herramienta recuerda sus opciones y se pueden borrar todas', async ({ page }) => {
  await page.goto('/es/datos-de-prueba/', { waitUntil: 'networkidle' });
  await page.getByLabel('JSON').check();
  await page.getByLabel('Cantidad de personas').fill('25');
  await page.goto('/es/convertir-colores/', { waitUntil: 'networkidle' });
  await page.getByLabel('O escribe su código').fill('#ff0000');
  await page.goto('/es/generar-contrasenas/', { waitUntil: 'networkidle' });
  await page.getByRole('slider', { name: 'Largo' }).fill('30');

  await page.goto('/es/datos-de-prueba/');
  await expect(page.getByLabel('JSON')).toBeChecked();
  await expect(page.getByLabel('Cantidad de personas')).toHaveValue('25');
  await page.goto('/es/convertir-colores/');
  await expect(page.getByLabel('Elige un color')).toHaveValue('#ff0000');
  await page.goto('/es/generar-contrasenas/');
  await expect(page.locator('.password-value')).toHaveText(/^\S{30}$/);

  await page.goto('/es/configuracion/', { waitUntil: 'networkidle' });
  const row = (name: string) => page.locator('.memory-list li', { hasText: name });
  await expect(row('Opciones de las herramientas')).toContainText(/\d+ bytes/);
  await expect(row('Modo e idioma')).toContainText('Nada');
  await page.getByLabel('Oscuro', { exact: true }).check();
  await expect(row('Modo e idioma')).toContainText('16 bytes');
  await page.getByRole('button', { name: 'Borrar todo lo guardado' }).click();
  expect(await page.evaluate(() => localStorage.length)).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Toca otra vez para borrar' }).click();
  await expect(page.getByText('Makits ya no recuerda nada')).toBeVisible();
  await expect(page.locator('.memory-total strong')).toHaveText('0 bytes');
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test('funciona aunque el navegador bloquee el almacenamiento', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', { get: () => { throw new Error('bloqueado'); } }),
  );
  await page.goto('/es/generar-contrasenas/');
  await page.getByLabel('Guardar historial en este navegador').check();
  await page.getByRole('button', { name: 'Generar otra' }).click();
  await expect(page.locator('.password-history li')).toHaveCount(1);
  await openMenu(page);
  await page.getByRole('switch', { name: 'Modo oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  expect(errors).toEqual([]);
});

/** Lo que ya tiene guardado quien usa Makits. Si cambias cómo se guarda algo, esto debe seguir leyéndose. */
const savedToday = {
  'makits-theme': 'dark',
  'makits-language': '"es"',
  'makits-favorites': '["merge-pdf","word-counter"]',
  'makits-recents': '["colors","split-pdf"]',
  'makits-color': '"#ff0000"',
  'makits-passwords': '{"length":20,"keys":["numbers"],"avoidLookalikes":false,"minNumbers":3,"minSymbols":1}',
  'makits-password-history': '{"enabled":true,"items":[{"password":"clave-guardada","time":1766500000000}]}',
  // Sin país: se guardó antes de poder elegirlo.
  'makits-test-data': '{"format":"json","selected":["nombres","ciudad"],"amount":"25","withTable":false}',
  'makits-transform-text': '{"format":"kebab","spaces":"all"}',
  'makits-photo-colors': '{"format":"HSL"}',
  'makits-compress-images': '{"format":"jpeg","size":"other","side":"640","mode":"weight","quality":60,"weight":"300"}',
  'makits-images-to-pdf': '{"size":"letter","margin":false}',
  'makits-compress-pdf': '{"strength":"strong"}',
  'makits-number-pdf': '{"spot":"top-right","style":"total","size":"large"}',
  'makits-qr-code': '{"look":"flat"}',
  'makits-word-counter': '{"limit":"280"}',
  'makits-contrast-color': '"#1b2f8f"',
  'makits-compare-texts': '{"list":false}',
  'makits-pomodoro': '{"work":45,"short":10,"long":20,"sound":false,"auto":true,"awake":false}',
  'makits-finger-chooser': '{"shape":"star","sound":true}',
};
const keep = (page: Page, items: Record<string, string>) =>
  page.addInitScript((data) => Object.entries(data).forEach(([key, value]) => localStorage.setItem(key, value)), items);

test('lo que la gente ya tiene guardado se sigue leyendo', async ({ page }) => {
  await keep(page, savedToday);
  await page.goto('/es/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('region', { name: 'Favoritos' }).locator('strong')).toHaveText(['Unir PDF', 'Contar palabras']);
  await page.goto('/es/recientes/');
  await expect(page.locator('.catalog strong')).toHaveText(['Convertir colores', 'Separar PDF']);

  await page.goto('/es/convertir-colores/');
  await expect(page.getByLabel('O escribe su código')).toHaveValue('#ff0000');
  await expect(page.getByLabel('Color del fondo')).toHaveValue('#1b2f8f');
  await page.goto('/es/contar-palabras/');
  await expect(page.getByLabel('Límite de caracteres')).toHaveValue('280');
  await page.goto('/es/generar-contrasenas/');
  await expect(page.locator('.password-value')).toHaveText(/^\d{20}$/);
  await page.getByRole('button', { name: 'Mostrar contraseña' }).click();
  await expect(page.locator('.password-history li')).toContainText('clave-guardada');
  await page.goto('/es/elegir-con-el-dedo/');
  await page.getByRole('button', { name: 'Forma y sonido' }).click();
  await expect(page.getByLabel('Estrella')).toBeChecked();
  await expect(page.getByLabel('Con sonido')).toBeChecked();
  await page.goto('/es/datos-de-prueba/');
  await expect(page.getByLabel('JSON')).toBeChecked();
  await expect(page.getByLabel('Cantidad de personas')).toHaveValue('25');
  await expect(page.getByLabel('País: Perú')).toBeVisible();
  await expect(page.getByLabel('Ciudad')).toBeChecked();
  await expect(page.getByLabel('Correo')).not.toBeChecked();
  await page.goto('/es/transformar-texto/');
  await expect(page.getByLabel('kebab-case')).toBeChecked();
  await page.getByLabel('Para escribir').check();
  await expect(page.getByLabel('Quitar todos')).toBeChecked();
  await page.goto('/es/colores-de-una-foto/');
  await page.setInputFiles('input[type=file]', 'public/favicon.png');
  await expect(page.getByRole('radio', { name: 'HSL' })).toBeChecked();
  await page.goto('/es/comprimir-imagenes/');
  await page.setInputFiles('input[type=file]', 'public/favicon.png');
  await expect(page.getByRole('button', { name: 'Descargar en JPG' })).toBeVisible();
  await expect(page.getByLabel('Lado más largo, en px')).toHaveValue('640');
  await expect(page.getByLabel('Peso máximo de cada una, en KB')).toHaveValue('300');
  await page.goto('/es/imagenes-a-pdf/');
  await page.setInputFiles('input[type=file]', 'public/favicon.png');
  await expect(page.getByRole('radio', { name: 'Carta' })).toBeChecked();
  await expect(page.getByLabel('Dejar un margen')).not.toBeChecked();
  await page.goto('/es/comprimir-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100]));
  await expect(page.getByRole('radio', { name: 'Mucho' })).toBeChecked();
  await page.goto('/es/numerar-pdf/');
  await page.setInputFiles('input[type=file]', await pdf('a.pdf', [100]));
  await expect(page.getByRole('radio', { name: 'Arriba a la derecha' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '1 / 1', exact: true })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'Grande' })).toBeChecked();
  await page.goto('/es/codigo-qr/');
  await expect(page.getByRole('radio', { name: 'Normal' })).toBeChecked();
});

for (const broken of ['{roto', 'null', '7', '"texto"', '[null]', '{"format":"otro","keys":7,"selected":7,"items":7}']) {
  test(`un dato guardado que no se entiende no rompe ninguna página: ${broken}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(`${page.url()}: ${error.message}`));
    const { 'makits-language': _, ...rest } = savedToday;
    await keep(page, Object.fromEntries(Object.keys(rest).map((key) => [key, broken])));
    for (const path of pagesIn('es')) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test('preguntar antes de borrar no borra, y la pregunta se retira sola', async ({ page }) => {
  await page.clock.install();
  await keep(page, savedToday);
  await page.goto('/es/configuracion/');
  await page.getByRole('button', { name: 'Borrar todo lo guardado' }).click();
  await expect(page.getByRole('button', { name: 'Toca otra vez para borrar' })).toBeVisible();
  // La cuenta empieza un instante después de verse la pregunta, y ese instante también depende del reloj.
  await page.clock.runFor(200);
  await page.clock.fastForward(5000);
  await expect(page.getByRole('button', { name: 'Borrar todo lo guardado' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(Object.keys(savedToday).length);
});

test('las opciones agregadas después también se siguen leyendo', async ({ page }) => {
  await keep(page, {
    'makits-passwords': '{"length":20,"keys":["numbers"],"avoidLookalikes":false,"minNumbers":3,"minSymbols":1,"mode":"phrase","words":5,"separator":".","capitals":false,"digit":false,"swaps":false,"pinLength":8}',
    'makits-transform-text': '{"format":"none","otherFormat":"dot","spaces":"keep","order":"za","unique":true,"noEmpty":true}',
    'makits-test-data': '{"format":"csv","selected":["direccion","uuid"],"amount":"3","withTable":true,"country":"MX"}',
  });
  await page.goto('/es/generar-contrasenas/');
  await expect(page.locator('.password-value')).toHaveText(/^[a-z]+(\.[a-z]+){4}$/);
  await page.getByRole('radio', { name: 'PIN' }).check();
  await expect(page.locator('.password-value')).toHaveText(/^\d{8}$/);
  await page.goto('/es/transformar-texto/');
  await expect(page.getByLabel('De la Z a la A')).toBeChecked();
  await expect(page.getByLabel('Quitar repetidas')).toBeChecked();
  await expect(page.getByLabel('Quitar vacías')).toBeChecked();
  await page.getByLabel('Para programar').check();
  await expect(page.getByLabel('dot.case')).toBeChecked();
  await page.goto('/es/datos-de-prueba/');
  await expect(page.locator('.data-preview th')).toHaveText(['Dirección', 'UUID']);
});
