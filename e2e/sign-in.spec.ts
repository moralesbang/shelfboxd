import { expect, test } from '@playwright/test'

import { URL_WITH_ACCOUNTS } from '../playwright.config'
import { openHomeOnceReactRuns } from './home-page'

test.use({ baseURL: URL_WITH_ACCOUNTS })

test('someone who goes back from Google can sign in again', async ({
  page,
}) => {
  const stayOnThePage = { status: 204 }
  await page.route('https://accounts.google.com/**', (route) =>
    route.fulfill(stayOnThePage),
  )
  await openHomeOnceReactRuns(page)
  const signIn = page.getByRole('button', { name: 'Sign in with Google' })

  const google = page.waitForRequest('https://accounts.google.com/**')
  await signIn.click()
  await google

  await expect(signIn).toBeEnabled()
})

test('someone who comes back without signing in sees that it failed', async ({
  page,
}) => {
  await page.goto('/game?error=access_denied')

  await expect(page.getByRole('alert')).toHaveText(
    'The sign-in failed. Try again.',
  )
})
