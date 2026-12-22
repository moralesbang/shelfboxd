import { expect, test } from '@playwright/test'

import type { Game, GameMatch } from '../src/games/game'
import { openHomeOnceReactRuns } from './home-page'

const COVER_URL = 'https://images.igdb.com/igdb/image/upload/cover.jpg'

const match: GameMatch = {
  slug: 'ember-hollow',
  name: 'Ember Hollow',
  releaseYear: 2024,
  thumbnailUrl: 'https://images.igdb.com/igdb/image/upload/thumbnail.jpg',
}

const game: Game = {
  ...match,
  externalId: '1',
  summary: 'A made-up game.',
  coverUrl: COVER_URL,
  creditUrl: 'https://www.igdb.com/games/ember-hollow',
  supportedConsoles: ['ps5'],
}

test('finds a game and opens it in the case', async ({ page }) => {
  await page.route('**/_serverFn/**', (route) => {
    const result = isSearch(route.request().url()) ? [match] : game
    return route.fulfill({ json: { result } })
  })
  await page.route('https://images.igdb.com/**', (route) =>
    route.fulfill({
      path: 'public/covers/ember-hollow/front.jpg',
      headers: { 'access-control-allow-origin': '*' },
    }),
  )
  await openHomeOnceReactRuns(page)

  await page.getByRole('searchbox').fill('ember')
  const cover = page.waitForResponse(COVER_URL)
  await page.getByRole('link', { name: 'Ember Hollow 2024' }).click()

  await expect(page).toHaveURL('/?game=ember-hollow')
  await expect(
    page.getByRole('link', { name: 'Game data from IGDB.com' }),
  ).toHaveAttribute('href', game.creditUrl)
  expect((await cover).ok()).toBe(true)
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

function isSearch(url: string) {
  return decodeURIComponent(url).includes('"text"')
}

function isFirstSearch(url: string) {
  return decodeURIComponent(url).includes('"first"')
}
