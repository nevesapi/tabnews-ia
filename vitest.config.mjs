import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.{js,mjs}'],
    globalSetup: ['./tests/setup/server.mjs'],
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
