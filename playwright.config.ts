import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const PORT_WITH_ACCOUNTS = 3101
export const URL_WITH_ACCOUNTS = `http://localhost:${PORT_WITH_ACCOUNTS}`

const TIMEOUT_WITHOUT_GRAPHICS_CARD_MS = 90_000
const DRAW_WEBGL_WITHOUT_GRAPHICS_CARD = '--enable-unsafe-swiftshader'
const TURN_WEBGL_OFF = '--disable-3d-apis'
const TESTS_IN_3D = '**/scene-3d.spec.ts'
const WITHOUT_ACCOUNTS = { BETTER_AUTH_SECRET: '' }

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  expect: { timeout: 15_000 },
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'without 3D',
      testIgnore: TESTS_IN_3D,
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: [TURN_WEBGL_OFF] },
      },
    },
    {
      name: '3D',
      testMatch: TESTS_IN_3D,
      timeout: TIMEOUT_WITHOUT_GRAPHICS_CARD_MS,
      expect: { timeout: TIMEOUT_WITHOUT_GRAPHICS_CARD_MS },
      dependencies: ['without 3D'],
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: [DRAW_WEBGL_WITHOUT_GRAPHICS_CARD] },
      },
    },
  ],
  webServer: [
    {
      command: 'bun run build && bun run start',
      env: { PORT: String(PORT), ...WITHOUT_ACCOUNTS },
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
