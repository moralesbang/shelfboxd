import type { Page } from '@playwright/test'

import type { Game, GameMatch } from '../src/games/game'

export const COVER_URL = 'https://images.igdb.com/igdb/image/upload/cover.jpg'

export const match: GameMatch = {
  slug: 'ember-hollow',
  name: 'Ember Hollow',
  releaseYear: 2024,
  thumbnailUrl: 'https://images.igdb.com/igdb/image/upload/thumbnail.jpg',
}

export const game: Game = {
  ...match,
  externalId: '1',
  summary: 'A made-up game.',
  coverUrl: COVER_URL,
  creditUrl: 'https://www.igdb.com/games/ember-hollow',
  supportedConsoles: ['ps5'],
}

export async function answerWithMadeUpGame(page: Page) {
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
}

function isSearch(url: string) {
  return decodeURIComponent(url).includes('"text"')
}
