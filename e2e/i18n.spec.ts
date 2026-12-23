import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { pages, pdf } from './helpers';

test('cada página enlaza a la misma en el otro idioma', async ({ page }) => {
  for (const [es, en] of pages) {
    await page.goto(es);
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL(en);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('link', { name: 'English' })).toHaveAttribute('aria-current', 'true');
    await page.getByRole('link', { name: 'Español' }).click();
    await expect(page).toHaveURL(es);
  }
});

test('en inglés, el listado busca, filtra y no sale del idioma', async ({ page }) => {
  await page.goto('/en/?type=pdf', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: 'PDF 3' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'All 8' }).click();
  await page.getByRole('searchbox', { name: 'Search tools' }).fill('sentences');
  await page.getByRole('link', { name: 'Word counter' }).click();
  await expect(page).toHaveURL('/en/word-counter/');
  await page.getByRole('link', { name: 'Back to the tools' }).click();
  await expect(page).toHaveURL('/en/#tools');
  await expect(page.getByRole('heading', { name: 'Tools', exact: true })).toBeInViewport();
});

test('en inglés, los archivos descargados también van en inglés', async ({ page }) => {
  await page.goto('/en/test-data/', { waitUntil: 'networkidle' });
  let event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download CSV' }).click();
  const csv = await event;
  expect(csv.suggestedFilename()).toBe('test-data.csv');
  expect((await readFile(await csv.path(), 'utf8')).split('\r\n')[0]).toBe('\uFEFFfirst_name,last_name,email,phone,dni');

  await page.goto('/en/');
  await page.setInputFiles('input[type=file]', [await pdf('a.pdf', [100]), await pdf('b.pdf', [200])]);
  await expect(page.getByText('The final PDF will have 2 pages')).toBeVisible();
  event = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Merge and download' }).click();
  expect((await event).suggestedFilename()).toBe('merged.pdf');
});
