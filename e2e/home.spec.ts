import { expect, test } from '@playwright/test'

import { openHomeOnceReactRuns } from './home-page'

test('shows the flat cover when the browser has no WebGL', async ({ page }) => {
  await openHomeOnceReactRuns(page)

  await expect(page.getByRole('img', { name: 'Sample case' })).toHaveAttribute(
    'src',
    /front\.jpg$/,
  )
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('says so when the search fails', async ({ page }) => {
  await page.route('**/_serverFn/**', (route) => route.abort())
  await openHomeOnceReactRuns(page)

  await page.getByRole('searchbox').fill('bloodborne')

  await expect(page.getByText('The search failed')).toBeVisible()
})
