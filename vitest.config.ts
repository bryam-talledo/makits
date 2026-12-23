import { defineConfig } from 'vitest/config';

// Los .spec.ts y .e2e.ts son de Playwright.
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
