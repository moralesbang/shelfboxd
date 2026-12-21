import { expect, test } from '@playwright/test'

import type { Game, GameMatch } from '../src/games/game'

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
  // The search sends a text and the game page sends a slug.
  await page.route('**/_serverFn/**', (route) => {
    const isSearch = decodeURIComponent(route.request().url()).includes(
      '"text"',
    )
    return route.fulfill({ json: { result: isSearch ? [match] : game } })
  })
  await page.route('https://images.igdb.com/**', (route) =>
    route.fulfill({
      path: 'public/covers/ember-hollow/front.jpg',
      headers: { 'access-control-allow-origin': '*' },
    }),
  )
  await page.goto('/')
  // The box ignores what is typed before React takes over the page.
  await expect(page.locator('canvas')).toBeVisible()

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
  await page.goto('/')
  await expect(page.locator('canvas')).toBeVisible()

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
