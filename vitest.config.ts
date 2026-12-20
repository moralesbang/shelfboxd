import { defineConfig } from 'vitest/config'

// Separate from `vite.config.ts`, whose plugins are for running the app.
export default defineConfig({
  // The running app owns the default cache folder, `node_modules/.vite`.
  cacheDir: 'node_modules/.vitest',
  resolve: { tsconfigPaths: true },
  test: { include: ['src/**/*.test.ts'] },
})
