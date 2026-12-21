import { expect, test } from 'bun:test'

import { gameSlugSchema } from './games.functions'

test('a slug has only the characters that IGDB uses', () => {
  expect(gameSlugSchema.safeParse('god-of-war-2018').success).toBe(true)
})

test.each(['', 'halo"', 'halo; fields *', 'Halo', 'ragnarök', 'halo\n'])(
  'the slug %j is rejected, so it cannot change the query to IGDB',
  (slug) => {
    expect(gameSlugSchema.safeParse(slug).success).toBe(false)
  },
)
