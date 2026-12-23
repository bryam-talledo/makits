import { defineConfig } from 'vitest/config';

// Los .spec.ts de e2e/ son de Playwright.
export default defineConfig({ test: { include: ['src/**/*.test.ts'] } });
