import { defineConfig } from 'vitest/config';
import { resolve } from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./test/setup.ts'],
    include: ['test/unit/**/*.test.ts', '**/*.test.ts'],
    exclude: ['test/e2e/**', '**/*.spec.ts'],
  },
  resolve: {
    alias: {
      '@shared': resolve(__dirname, './shared/src'),
      '@client': resolve(__dirname, './client/src'),
      '@server': resolve(__dirname, './server/src'),
    },
  },
});