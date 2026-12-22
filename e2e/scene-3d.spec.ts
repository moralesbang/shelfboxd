import { expect, test } from '@playwright/test'

import { openHomeOnceReactRuns } from './home-page'
import { answerWithMadeUpGame } from './made-up-game'

test('draws the sample case and the case of a game in 3D', async ({ page }) => {
  const errors: Array<string> = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await answerWithMadeUpGame(page)

  await openHomeOnceReactRuns(page)
  await expect(page.locator('canvas')).toBeVisible()

  await page.getByRole('searchbox').fill('ember')
  await page.getByRole('link', { name: 'Ember Hollow 2024' }).click()
  await expect(
    page.getByRole('img', { name: 'Ember Hollow case' }),
  ).toBeVisible()
  await expect(page.locator('canvas')).toBeVisible()
  expect(errors).toEqual([])
})
