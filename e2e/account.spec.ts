import { expect, test } from '@playwright/test'

// The tests run without credentials, so the app has no accounts.

test('hides the sign-in without credentials', async ({ page, request }) => {
  await page.goto('/')

  await expect(page.getByRole('searchbox')).toBeVisible()
  await expect(page.getByRole('button', { name: /sign in/i })).toHaveCount(0)
  expect((await request.get('/api/auth/get-session')).status()).toBe(404)
})

test('sends a visitor without a session from the username page to the home page', async ({
  page,
}) => {
  await page.goto('/username')

  await expect(page).toHaveURL('/')
})
