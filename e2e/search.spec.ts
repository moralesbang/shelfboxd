import { expect, test } from '@playwright/test'

import { openHomeOnceReactRuns } from './home-page'
import { answerWithMadeUpGame, COVER_URL, game, match } from './made-up-game'

test('finds a game and opens it in the case', async ({ page }) => {
  await answerWithMadeUpGame(page)
  await openHomeOnceReactRuns(page)

  await page.getByRole('searchbox').fill('ember')
  const cover = page.waitForResponse(COVER_URL)
  await page.getByRole('link', { name: 'Ember Hollow 2024' }).click()

  await expect(page).toHaveURL('/game?game=ember-hollow')
  await expect(
    page.getByRole('link', { name: 'Game data from IGDB.com' }),
  ).toHaveAttribute('href', game.creditUrl)
  expect((await cover).ok()).toBe(true)
  await expect(
    page.getByRole('img', { name: 'Ember Hollow case' }),
  ).toBeVisible()
  await expect(page.getByRole('searchbox')).toHaveValue('')
})

test('an answer that arrives late does not replace the current one', async ({
  page,
}) => {
  const lateAnswer = Promise.withResolvers<void>()
  await page.route('**/_serverFn/**', async (route) => {
    const isLate = isFirstSearch(route.request().url())
    if (isLate) await lateAnswer.promise
    await route.fulfill({ json: { result: isLate ? [] : [match] } })
  })
  await openHomeOnceReactRuns(page)

  const firstRequest = page.waitForRequest((request) =>
    isFirstSearch(request.url()),
  )
  await page.getByRole('searchbox').fill('first')
  await firstRequest
  await page.getByRole('searchbox').fill('second')
  const result = page.getByRole('link', { name: 'Ember Hollow 2024' })
  await expect(result).toBeVisible()

  const firstResponse = page.waitForResponse((response) =>
    isFirstSearch(response.url()),
  )
  lateAnswer.resolve()
  await (await firstResponse).finished()
  await page.waitForTimeout(500)

  await expect(result).toBeVisible()
})

function isFirstSearch(url: string) {
  return decodeURIComponent(url).includes('"first"')
}
