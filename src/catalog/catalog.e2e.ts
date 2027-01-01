import { expect } from '@playwright/test';
import { dragged, drop, image, pdf, test } from '../../e2e/helpers';

const picker = 'input[type=file]';

test('el botón de la portada lleva al listado', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/es/', { waitUntil: 'networkidle' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('link', { name: 'Ver herramientas' }).click();
  await expect(page).toHaveURL(/#herramientas$/);
  const heading = page.getByRole('heading', { name: 'Herramientas' });
  await expect.poll(async () => (await heading.boundingBox())!.y).toBeLessThan(80);

  // Filtrar no debe mover la página bajo el cursor.
  const before = (await heading.boundingBox())!.y;
  await page.getByRole('button', { name: 'PDF 9' }).click();
  await expect(page.locator('.catalog li')).toHaveCount(9);
  expect(Math.abs((await heading.boundingBox())!.y - before)).toBeLessThan(2);
});

test('al bajar, los filtros siguen a mano y un botón devuelve arriba', async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/');
  const up = page.getByRole('button', { name: 'Volver arriba' });
  await expect(up).toBeHidden();

  // Hasta las herramientas de PDF, todavía dentro del listado: pasado él, los filtros se van con la página.
  await page.locator('.catalog li').nth(15).evaluate((card) => card.scrollIntoView({ block: 'start', behavior: 'instant' }));
  // En el celular la fila se desliza hasta el filtro de la sección que se ve: «Todas» puede quedar a un lado.
  const marked = page.locator('.filters [data-marked="true"]').first();
  await expect.poll(async () => (await marked.boundingBox())!.y).toBeLessThan(40);
  await expect(marked).toBeInViewport();

  // Al filtrar desde abajo, lo filtrado se ve desde el principio.
  await page.getByRole('button', { name: 'Texto 4' }).click();
  await expect(page.locator('.catalog li').first()).toBeInViewport();

  await page.getByRole('button', { name: `Todas ${total}` }).click();
  await page.mouse.wheel(0, 1500);
  await up.click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(up).toBeHidden();
});

for (const [size, width, height] of [['móvil', 390, 640], ['escritorio', 1280, 700]] as const) {
  test(`las tarjetas entran cada vez, al bajar y al subir, en ${size}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/es/');
    const cards = page.locator('.tools .catalog li');
    const opacity = (card: typeof cards) => () => card.evaluate((li) => Number(getComputedStyle(li).opacity));
    const show = (card: typeof cards) => card.evaluate((li) => li.scrollIntoView({ block: 'center', behavior: 'instant' }));
    for (let turn = 0; turn < 2; turn++) {
      // Bajando entra desde abajo y, al subir, la primera vuelve desde arriba.
      await expect.poll(opacity(cards.last())).toBe(0);
      await show(cards.last());
      await expect.poll(opacity(cards.last())).toBe(1);
      await expect.poll(opacity(cards.first())).toBe(0);
      await show(cards.first());
      await expect.poll(opacity(cards.first())).toBe(1);
      // Subiendo a saltos, la que asoma por arriba entra desde arriba.
      await show(cards.last());
      await expect.poll(opacity(cards.first())).toBe(0);
      await cards.first().evaluate((li) => scrollTo({ top: li.getBoundingClientRect().top + scrollY - 70, behavior: 'instant' }));
      await expect.poll(() => cards.first().evaluate((li) => li.style.getPropertyValue('--desde'))).toBe('-2rem');
      await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    }
    // Ninguna de las que están a la vista se queda escondida.
    const hidden = () => cards.evaluateAll((all) => all.filter((li) => {
      const box = li.getBoundingClientRect();
      return box.bottom > 80 && box.top < innerHeight && getComputedStyle(li).opacity === '0';
    }).length);
    await expect.poll(hidden).toBe(0);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await expect.poll(hidden).toBe(0);
  });
}

test('el listado completo va por secciones y, al filtrar o buscar, en una sola lista', async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const headings = page.locator('.tools .tool-group h3');
  await expect(headings).toHaveText(['Texto', 'Datos y utilidades', 'Imágenes', 'PDF']);
  await page.getByRole('button', { name: 'PDF 9' }).click();
  await expect(headings).toHaveCount(0);
  await page.getByRole('button', { name: `Todas ${total}` }).click();
  await page.getByRole('searchbox').fill('pdf');
  await expect(headings).toHaveCount(0);
});

for (const [size, width, height] of [['móvil', 390, 700], ['escritorio', 1280, 800]] as const) {
  test(`al bajar, se marca el filtro de la sección que se ve, en ${size}`, async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/es/', { waitUntil: 'networkidle' });
    const marked = page.locator('.filters [data-marked="true"]');
    await expect(marked).toHaveText([`Todas ${total}`]);
    const show = (group: string) =>
      page.locator(`.tool-group[data-group="${group}"]`).evaluate((section) => scrollTo({ top: section.getBoundingClientRect().top + scrollY - 100, behavior: 'instant' }));
    await show('text');
    await expect(marked).toHaveText(['Texto 4']);
    await show('data');
    await expect(marked).toHaveText(['Datos 1', `Utilidades ${total - 18}`]);
    // No hasta el final de la página: pasado el listado, los filtros se van con él y queda el pie.
    await show('pdf');
    await expect(marked).toHaveText(['PDF 9']);
    await expect(marked).toBeInViewport();
    // Solo se marca: el listado sigue completo.
    await expect(page.locator('.tools .catalog li')).toHaveCount(total);
    await expect(page.getByRole('button', { name: `Todas ${total}` })).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(marked).toHaveText([`Todas ${total}`]);
  });
}

test('en el celular la portada no lleva el botón: las herramientas ya asoman', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/');
  await expect(page.getByRole('link', { name: 'Ver herramientas' })).toBeHidden();
  await expect(page.locator('.tools .catalog li').first()).toBeInViewport();
});

test('los títulos suben al entrar en la pantalla y los iconos parpadean', async ({ page }) => {
  await page.goto('/es/');
  const title = page.locator('.tool-group h3').last();
  await expect(title).toHaveClass(/to-reveal/);
  const drawing = page.evaluate(
    () => new Promise((done) => addEventListener('animationstart', (event) => event.animationName === 'blink' && done(true), true)),
  );
  await title.evaluate((heading) => heading.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(title).not.toHaveClass(/to-reveal|revealing/);
  await expect(title.locator('span')).toHaveCSS('opacity', '1');
  expect(await drawing).toBe(true);
});

test('cada herramienta tiene un icono distinto', async ({ page }) => {
  await page.goto('/es/');
  const icons = await page.locator('.catalog a').evaluateAll((links) => links.map((link) => link.querySelector('svg')?.innerHTML));
  expect(icons.every(Boolean)).toBe(true);
  expect(new Set(icons).size).toBe(icons.length);
});

test('el Maki grande solo sale cuando hay sitio', async ({ page }) => {
  await page.goto('/es/');
  for (const [width, visible] of [[390, false], [735, false], [736, true], [1280, true]] as const) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.locator('.hero-maki')).toBeVisible({ visible });
  }
});

test('los filtros por tipo se conservan al volver atrás', async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
  await page.goto('/es/', { waitUntil: 'networkidle' });
  await expect(page.locator('.catalog li')).toHaveCount(total);
  await page.getByRole('button', { name: 'PDF 9' }).click();
  await expect(page.locator('.catalog li')).toHaveCount(9);
  await expect(page).toHaveURL(/tipo=pdf/);

  await page.getByRole('link', { name: 'Unir PDF' }).click();
  await expect(page).toHaveURL(/unir-pdf/);
  await page.goBack();
  await expect(page.getByRole('button', { name: 'PDF 9' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.catalog li')).toHaveCount(9);

  await page.getByRole('button', { name: `Todas ${total}` }).click();
  await expect(page.locator('.catalog li')).toHaveCount(total);
  await expect(page).not.toHaveURL(/tipo=/);
});

test('el buscador se combina con el filtro y ofrece salida si no hay resultados', async ({ page, isMobile }) => {
    // En computadora no sale lo que necesita pantalla táctil.
    const total = isMobile ? 24 : 23;
  await page.goto('/es/?tipo=pdf', { waitUntil: 'networkidle' });
  const search = page.getByRole('searchbox');
  await search.fill('caracteres');
  await expect(page.getByText('No encontramos «caracteres» en PDF.')).toBeVisible();
  await page.getByRole('button', { name: 'Ver todas las herramientas' }).click();
  await expect(page.locator('.catalog li')).toHaveCount(total);
  await expect(search).toBeFocused();

  await search.fill('contar caracteres');
  await expect(page.locator('.catalog li')).toHaveCount(1);
  // El Enter que confirma una palabra a medio componer (japonés, chino) no abre nada.
  const opened = await search.evaluate((input) => {
    const enter = new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
    input.dispatchEvent(enter);
    return new Promise((done) => setTimeout(() => done(location.pathname), 300));
  });
  expect(opened).toBe('/es/');
  await search.press('Enter');
  await expect(page).toHaveURL(/contar-palabras/);
});

test('el filtro elegido queda a la vista al abrir un enlace con tipo', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'solo aplica a pantallas táctiles');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/es/?tipo=pdf', { waitUntil: 'networkidle' });
  const chip = page.getByRole('button', { name: 'PDF 9' });
  await chip.scrollIntoViewIfNeeded();
  const box = (await chip.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
});

test('desde la portada, abrir PDF lleva a unirlos', async ({ page }) => {
  await page.goto('/es/');
  await page.setInputFiles(picker, [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByRole('heading', { name: 'Unir PDF' })).toBeVisible();
  await expect(page.getByText('El PDF final tendrá 2 páginas')).toBeVisible();
});

test('desde la portada, con un solo PDF se elige qué hacer', async ({ page }) => {
  await page.goto('/es/');
  await page.setInputFiles(picker, await pdf('tesis.pdf', [100, 200, 300]));
  await expect(page.getByRole('heading', { name: '¿Qué quieres hacer con tu PDF?' })).toBeFocused();
  await page.getByRole('button', { name: 'Separar PDF' }).click();
  await expect(page.getByRole('heading', { name: 'Separar PDF' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Página 3' })).toBeVisible();
});

test('desde la portada, abrir un .txt lleva al contador', async ({ page }) => {
  await page.goto('/es/');
  await page.setInputFiles(picker, { name: 'nota.txt', mimeType: 'text/plain', buffer: Buffer.from('Hola Perú') });
  await expect(page.getByLabel('Tu texto')).toHaveValue('Hola Perú');
  await expect(page.locator('.counter-main dd')).toHaveText('2');
});

test('desde la portada, con un .md se elige entre convertirlo y contar sus palabras', async ({ page }) => {
  const file = { name: 'apuntes.md', mimeType: '', buffer: Buffer.from('# Hola Perú') };
  await page.goto('/es/');
  await page.setInputFiles(picker, file);
  await expect(page.getByRole('heading', { name: '¿Qué quieres hacer con tu texto?' })).toBeFocused();
  await expect(page.locator('.catalog strong')).toHaveText(['Convertir Markdown', 'Contar palabras']);
  await page.getByRole('button', { name: 'Convertir Markdown' }).click();
  await expect(page.getByRole('heading', { name: 'Hola Perú' })).toBeVisible();

  await page.getByRole('button', { name: 'Volver a las herramientas' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
  await page.setInputFiles(picker, file);
  await page.getByRole('button', { name: 'Contar palabras' }).click();
  await expect(page.locator('.counter-main dd')).toHaveText('2');
});

test('los enlaces a un filtro sirven con tilde y sin ella', async ({ page }) => {
  for (const type of ['imagenes', 'imágenes']) {
    await page.goto(`/es/?tipo=${type}`);
    await expect(page.locator('.catalog strong')).toHaveText(['Comprimir y convertir imágenes', 'Tapar datos en una foto', 'Quitar datos de fotos', 'Colores de una foto']);
  }
});

test('desde la portada, con varias imágenes se elige qué hacer', async ({ page }) => {
  await page.goto('/es/');
  const [a, b] = [await image(page, 'a.jpg', [80, 60]), await image(page, 'b.png', [60, 80], 'image/png')];
  await page.setInputFiles(picker, [a, b]);
  await expect(page.getByRole('heading', { name: '¿Qué quieres hacer con tus imágenes?' })).toBeFocused();
  for (const name of ['Comprimir y convertir imágenes', 'Quitar datos de fotos', 'Imágenes a PDF']) {
    await page.getByRole('button', { name }).click();
    await expect(page.locator('.images-list strong').filter({ hasText: /^[ab]\./ })).toHaveText(['a.jpg', 'b.png']);
    await page.getByRole('button', { name: 'Volver a las herramientas' }).click();
    await expect(page.getByRole('searchbox')).toBeVisible();
    await page.setInputFiles(picker, [a, b]);
  }
  await expect(page.locator('.catalog li')).toHaveCount(3);
});

test('desde la portada, con una foto se elige qué hacer', async ({ page }) => {
  await page.goto('/es/');
  await page.setInputFiles(picker, 'public/favicon.png');
  await expect(page.getByRole('heading', { name: '¿Qué quieres hacer con tu imagen?' })).toBeFocused();
  await expect(page.locator('.catalog li')).toHaveCount(5);
  await page.getByRole('button', { name: 'Colores de una foto' }).click();
  await expect(page.getByRole('heading', { name: 'Colores de una foto' })).toBeFocused();
  await expect(page.locator('.photo-code').first()).toBeVisible();
});

test('desde una herramienta se vuelve al listado', async ({ page }) => {
  await page.goto('/es/contar-palabras/');
  await page.getByRole('link', { name: 'Volver a las herramientas' }).click();
  await expect(page.getByRole('heading', { name: 'Herramientas' })).toBeInViewport();
});

test('el buscador ocupa todo el ancho cuando no cabe junto a los filtros', async ({ page }) => {
  await page.goto('/es/');
  const sizes = () =>
    page.evaluate(() => {
      const [bar, filters, input] = ['.tools', '.filters', '.tools-bar input'].map((item) => document.querySelector(item)!.getBoundingClientRect());
      return { below: input!.top >= filters!.bottom || input!.bottom <= filters!.top, full: Math.abs(input!.width - bar!.width) < 1 };
    });
  for (const width of [390, 740, 800]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await sizes(), `a ${width}`).toEqual({ below: true, full: true });
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  expect(await sizes()).toEqual({ below: false, full: false });
});

test('la portada explica qué archivos no puede abrir', async ({ page }) => {
  await page.goto('/es/');
  const text = (name: string) => ({ name, mimeType: 'text/plain', buffer: Buffer.from('hola') });
  const photo = { name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('x') };
  const zip = { name: 'fotos.zip', mimeType: 'application/zip', buffer: Buffer.from('x') };
  for (const files of [[zip], [photo, text('a.txt')], [text('a.txt'), text('b.txt')], [await pdf('a.pdf', [100]), text('a.txt')]]) {
    await page.reload({ waitUntil: 'networkidle' });
    await page.setInputFiles(picker, files);
    await expect(page.getByRole('alert')).toHaveText('Por ahora puedes abrir uno o varios PDF, una o varias imágenes, o un solo archivo de texto (.txt o .md).');
  }
});

test('se puede soltar un archivo en cualquier parte de la portada, y volver', async ({ page }) => {
  await page.goto('/es/', { waitUntil: 'networkidle' });
  const files = [await pdf('tesis.pdf', [100, 200])];
  await page.locator('footer').dispatchEvent('dragover', { dataTransfer: await dragged(page, files) });
  await expect(page.getByText('Suelta el archivo para abrirlo')).toBeVisible();
  await drop(page.locator('footer'), files);
  await page.getByRole('button', { name: 'Ordenar PDF' }).click();
  await expect(page.locator('.organize-row span')).toHaveText(['Página 1', 'Página 2']);
  await page.getByRole('button', { name: 'Volver a las herramientas' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('¿Qué necesitas hacer hoy?');
});

test('el globo de la portada aparece creciendo, sin ensanchar la página ni mover lo demás', async ({ page }) => {
  await page.goto('/es/');
  const frames = await page.getByRole('heading', { level: 1 }).evaluate((bubble) => {
    const animations = bubble.getAnimations();
    for (const animation of animations) animation.pause();
    return [0, 530, 800].map((time) => {
      for (const animation of animations) animation.currentTime = time;
      return {
        width: bubble.getBoundingClientRect().width / (bubble as HTMLElement).offsetWidth,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        intro: document.querySelector('.hero-intro')!.getBoundingClientRect().top,
      };
    });
  });
  expect(frames[0]!.width).toBe(0);
  expect(frames[1]!.width).toBeGreaterThan(1);
  expect(frames[2]!.width).toBeCloseTo(1);
  expect(frames.map(({ overflow }) => overflow)).toEqual([0, 0, 0]);
  expect(new Set(frames.map(({ intro }) => intro)).size).toBe(1);
});

test('con movimiento reducido, el globo está desde el principio', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/es/');
  const heading = page.getByRole('heading', { level: 1 });
  await expect(heading).toBeVisible();
  expect(await heading.evaluate((bubble) => bubble.getAnimations().length)).toBe(0);
});
