import { expect } from '@playwright/test';
import { test } from './helpers';

test('si el navegador no deja copiar, cada herramienta lo dice', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('bloqueado'));
  });
  const copy = async (path: string, button: string, prepare?: () => Promise<void>) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await prepare?.();
    await page.getByRole('button', { name: button, exact: true }).click();
    await expect(page.getByRole('alert'), path).toContainText('copiar');
    await expect(page.getByRole('button', { name: 'Copiado' }), path).toHaveCount(0);
  };
  await copy('/es/generar-contrasenas/', 'Copiar');
  await copy('/es/convertir-colores/', 'Copiar HEX');
  await copy('/es/datos-de-prueba/', 'Copiar');
  await copy('/es/transformar-texto/', 'Copiar resultado', () => page.getByLabel('Tu texto').fill('hola'));
  await copy('/es/colores-de-una-foto/', 'Copiar todos', () => page.setInputFiles('input[type=file]', 'public/favicon.png'));
});
