import { expect } from '@playwright/test';
import { localeNames, locales } from '../src/shared/i18n';
import { pagesIn, test } from './helpers';

// Lo básico de toda página: que cargue sin errores, que se pueda encontrar y que un lector de pantalla la entienda.
for (const locale of locales) {
  test(`en ${localeNames[locale]} cada página está completa y sus enlaces funcionan`, async ({ page, request }) => {
    const problems: string[] = [];
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    page.on('pageerror', (error) => problems.push(error.message));
    const titles = new Set<string>();
    const links = new Set<string>();

    for (const path of pagesIn(locale)) {
      await page.goto(path, { waitUntil: 'networkidle' });
      titles.add(await page.title());
      const found = await page.evaluate(() => {
        const all = <T extends Element>(selector: string) => [...document.querySelectorAll<T>(selector)];
        const ids = all('[id]:not(svg *)').map((element) => element.id);
        return {
          description: document.querySelector<HTMLMetaElement>('meta[name=description]')!.content.length > 20,
          headings: all('h1').length,
          languages: all('link[rel=alternate]').length,
          repeatedIds: ids.filter((id, index) => ids.indexOf(id) !== index),
          withoutName: [
            ...all('a, button').filter((element) => !element.getAttribute('aria-label') && !element.textContent!.trim()),
            ...all<HTMLInputElement>('input:not([type=file]), textarea').filter((element) => !element.getAttribute('aria-label') && !element.labels!.length),
            ...all('img:not([alt])'),
          ].map((element) => element.outerHTML),
          links: all<HTMLAnchorElement>('a[href], link[rel=alternate]').map((link) => link.href.split('#')[0]!),
        };
      });
      for (const link of found.links) if (new URL(link).origin === new URL(page.url()).origin) links.add(link);
      expect({ ...found, links: [] }, path).toEqual({
        description: true,
        headings: 1,
        languages: locales.length + 1, // y la de quien no habla ninguno
        repeatedIds: [],
        withoutName: [],
        links: [],
      });
    }

    expect(titles.size, 'cada página tiene su título').toBe(pagesIn(locale).length);
    for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
    expect(problems).toEqual([]);
  });
}
