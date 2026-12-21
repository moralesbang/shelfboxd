import { defineConfig, devices } from '@playwright/test'

const PORT = 3100

// Tests the production build, so it can run next to the app on port 3000.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Drawing the scene without a graphics card slows the whole page on GitHub.
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Draws WebGL without a graphics card, like the ones GitHub lacks.
        launchOptions: { args: ['--enable-unsafe-swiftshader'] },
      },
    },
  ],
  webServer: {
    command: 'bun run build && bun run start',
    env: { PORT: String(PORT) },
    url: `http://localhost:${PORT}`,
    timeout: 120_000,
  },
})
