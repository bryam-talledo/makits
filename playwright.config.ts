import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Cada herramienta guarda su prueba en su carpeta; en e2e/ están las de toda la web.
  testDir: '.',
  testMatch: ['e2e/*.spec.ts', 'src/**/*.e2e.ts'],
  fullyParallel: true,
  use: {
    baseURL: 'http://127.0.0.1:4322',
    locale: 'es-PE',
    // Opcional: usar un Chromium ya instalado en vez del que descarga Playwright.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  // Se prueba lo mismo que se publicará: la compilación final con sus cabeceras.
  webServer: {
    command: 'npm run build && npm run serve',
    url: 'http://127.0.0.1:4322',
    reuseExistingServer: false,
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'móvil', use: { ...devices['Pixel 7'] } },
  ],
});
