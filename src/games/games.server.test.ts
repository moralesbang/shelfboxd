import { beforeEach, expect, test } from 'bun:test'

import { user } from '../auth/auth.schema.server'
import { openDatabase } from '../database/database.server'
import { items } from '../items/items.schema.server'
import { wishlist } from '../library/library.schema.server'
import type { Game } from './game'
import { games } from './games.schema.server'
import { saveGame } from './games.server'

const GAME: Game = {
  externalId: '7334',
  slug: 'bloodborne',
  name: 'Bloodborne',
  summary: 'A hunt in Yharnam.',
  releaseYear: 2015,
  coverUrl: 'https://example.com/cover.jpg',
  thumbnailUrl: 'https://example.com/thumbnail.jpg',
  creditUrl: 'https://example.com/bloodborne',
  supportedConsoles: ['ps4'],
}

let database: ReturnType<typeof openDatabase>

beforeEach(() => {
  database = openDatabase(':memory:')
})

test('a saved game keeps its data and its identity', () => {
  const itemId = saveGame(database, GAME)

  const { externalId, releaseYear = null, ...data } = GAME
  expect(database.select().from(games).all()).toEqual([
    { ...data, releaseYear, itemId, fetchedAt: expect.any(Date) },
  ])
  expect(database.select().from(items).all()).toEqual([
    { id: itemId, type: 'game', source: 'igdb', externalId },
  ])
})

test('saving a game again refreshes its copy and keeps its item', () => {
  const itemId = saveGame(database, GAME)

  const again = saveGame(database, {
    ...GAME,
    slug: 'bloodborne-1',
    releaseYear: undefined,
    supportedConsoles: ['ps4', 'ps5'],
  })

  expect(again).toBe(itemId)
  expect(database.select().from(items).all()).toHaveLength(1)
  expect(database.select().from(games).all()).toMatchObject([
    {
      slug: 'bloodborne-1',
      releaseYear: null,
      supportedConsoles: ['ps4', 'ps5'],
    },
  ])
})

test('a slug can move to another game without touching a wishlist', () => {
  const now = new Date()
  const oldItemId = saveGame(database, GAME)
  database
    .insert(user)
    .values({
      id: 'ana',
      name: 'Ana',
      email: 'ana@example.com',
      createdAt: now,
      updatedAt: now,
    })
    .run()
  database
    .insert(wishlist)
    .values({ userId: 'ana', itemId: oldItemId, addedAt: now })
    .run()

  const newItemId = saveGame(database, { ...GAME, externalId: '99' })

  expect(newItemId).not.toBe(oldItemId)
  expect(database.select().from(games).all()).toMatchObject([
    { itemId: newItemId, slug: 'bloodborne' },
  ])
  expect(database.select().from(wishlist).all()).toMatchObject([
    { itemId: oldItemId },
  ])
})
