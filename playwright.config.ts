import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const PORT_WITH_ACCOUNTS = 3101
export const URL_WITH_ACCOUNTS = `http://localhost:${PORT_WITH_ACCOUNTS}`

// Tests the production build, so it can run next to the app on port 3000.
export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  // Drawing the scene without a graphics card slows the whole page on GitHub.
  timeout: 90_000,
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
  webServer: [
    {
      command: 'bun run build && bun run start',
      // Bun reads `.env.local`, but GitHub has no credentials. Without this, the
      // tests would run with accounts here and without them there.
      env: { PORT: String(PORT), BETTER_AUTH_SECRET: '' },
      url: `http://localhost:${PORT}`,
      timeout: 120_000,
    },
    {
      command: 'bun run start',
      env: {
        PORT: String(PORT_WITH_ACCOUNTS),
        DATABASE_PATH: ':memory:',
        GOOGLE_CLIENT_ID: 'made-up-client-id',
        GOOGLE_CLIENT_SECRET: 'made-up-client-secret',
        BETTER_AUTH_SECRET: 'made-up-secret-only-for-the-tests-1234',
        BETTER_AUTH_URL: URL_WITH_ACCOUNTS,
      },
      url: URL_WITH_ACCOUNTS,
    },
  ],
})
