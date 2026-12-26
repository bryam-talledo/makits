import { expect } from '@playwright/test';
import { tools } from '../src/catalog/tools';
import { locales } from '../src/shared/i18n';
import { texts } from '../src/shared/texts';
import { pdf, test } from './helpers';

// El aviso de que los archivos no se guardan: a la vista cuando hay alguno, sin ocupar sitio.

const { notSaved, notSavedHelp } = texts.es;

test('sale al abrir un archivo y, al tocarlo, explica qué pasa al recargar', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  const notice = page.getByRole('button', { name: notSaved });
  await expect(notice).toHaveCount(0);
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(notice.getByText(notSaved)).toBeVisible();
  await expect(page.getByText(notSavedHelp)).toHaveCount(0);

  await notice.click();
  await expect(page.getByText(notSavedHelp)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByText(notSavedHelp)).toHaveCount(0);
  await notice.click();
  await page.getByText('El PDF final tendrá 2 páginas').click();
  await expect(page.getByText(notSavedHelp)).toHaveCount(0);

  for (const name of ['a.pdf', 'b.pdf']) await page.getByRole('button', { name: `Quitar ${name}` }).click();
  await expect(notice).toHaveCount(0);
});

test('también al seguir con otra herramienta', async ({ page }) => {
  await page.goto('/es/unir-pdf/');
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await page.locator('[data-continue]').click();
  await expect(page.getByRole('button', { name: notSaved })).toHaveCount(0);
  await page.getByRole('button', { name: 'Firmar PDF' }).click();
  await expect(page.getByRole('button', { name: notSaved })).toHaveCount(1);
});

for (const locale of locales) {
  test(`no mueve la página ni se sale en ningún título: ${locale}`, async ({ page, isMobile }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: isMobile ? 360 : 1100, height: 800 });
    for (const tool of tools.filter(({ category }) => category === 'pdf' || category === 'images')) {
      await page.goto(tool[locale].path);
      const top = () => page.locator('.tool-summary').evaluate((element) => element.getBoundingClientRect().top + scrollY);
      const before = await top();
      const isImage = tool.category === 'images' || tool.id === 'images-to-pdf';
      await page.setInputFiles('input[type=file]', isImage ? 'public/favicon.png' : await pdf('a.pdf', [100]));
      const notice = page.getByRole('button', { name: texts[locale].notSaved });
      await expect(notice).toBeVisible();
      expect(await top(), tool.id).toBe(before);
      await notice.click();
      const box = (await page.getByText(texts[locale].notSavedHelp).boundingBox())!;
      expect(box.x, tool.id).toBeGreaterThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), tool.id).toBeLessThanOrEqual(0);
      // En dos líneas como mucho, y sin tapar el título.
      expect((await notice.boundingBox())!.height, tool.id).toBeLessThanOrEqual(44);
      const overlaps = await notice.evaluate((button) => {
        const icon = button.querySelector('svg')!.getBoundingClientRect();
        return ['main h1', '.tool-back'].some((selector) => {
          const range = document.createRange();
          range.selectNodeContents(document.querySelector(selector)!);
          return [...range.getClientRects()].some((line) => line.right > icon.left && line.top < icon.bottom && line.bottom > icon.top);
        });
      });
      expect(overlaps, tool.id).toBe(false);
      // Si se lee la frase, va pegada a la derecha y separada del título.
      const space = await notice.evaluate((button) => {
        const box = (element: Element) => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return range.getBoundingClientRect();
        };
        const text = box(button.querySelector('span')!);
        return text.width ? {
          left: button.querySelector('svg')!.getBoundingClientRect().left - box(document.querySelector('main h1')!).right,
          right: document.querySelector('.tool-title')!.getBoundingClientRect().right - text.right,
        } : null;
      });
      if (space) {
        expect(space.left, tool.id).toBeGreaterThanOrEqual(15.5);
        expect(space.right, tool.id).toBeLessThanOrEqual(1);
      }
    }
  });
}
