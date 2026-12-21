import { beforeEach, expect, test } from 'bun:test'

import { eq } from 'drizzle-orm'

import { user } from '../auth/auth.schema.server'
import { openDatabase } from '../database/database.server'
import { games } from '../games/games.schema.server'
import { items } from '../items/items.schema.server'
import {
  entries,
  gameEntries,
  gameEntryConsoles,
  wishlist,
} from './library.schema.server'

const NOW = new Date('2026-12-21T12:00:00Z')
const ENTRY = { userId: 'ana', itemId: 1, year: 2025, addedAt: NOW }

let database: ReturnType<typeof openDatabase>

beforeEach(() => {
  database = openDatabase(':memory:')
  database.insert(user).values(person('ana', 'Ana')).run()
  database
    .insert(items)
    .values({ id: 1, type: 'game', source: 'igdb', externalId: '7334' })
    .run()
})

function person(id: string, username: string | null) {
  return {
    id,
    username,
    name: id,
    email: `${id}@example.com`,
    createdAt: NOW,
    updatedAt: NOW,
  }
}

function logGame() {
  database
    .insert(entries)
    .values({ ...ENTRY, id: 1 })
    .run()
  database.insert(gameEntries).values({ entryId: 1, status: 'playing' }).run()
  database
    .insert(gameEntryConsoles)
    .values({ entryId: 1, console: 'ps4', isMain: true })
    .run()
}

test('a person has one entry for each game', () => {
  logGame()

  expect(() => database.insert(entries).values(ENTRY).run()).toThrow('UNIQUE')
})

test.each([0, 4.5, 11])(
  'a rating of %p half stars is rejected',
  (ratingInHalfStars) => {
    expect(() =>
      database
        .insert(entries)
        .values({ ...ENTRY, ratingInHalfStars })
        .run(),
    ).toThrow('CHECK')
  },
)

test.each([0, 4.5, 13])('month %p is rejected', (month) => {
  expect(() =>
    database
      .insert(entries)
      .values({ ...ENTRY, month })
      .run(),
  ).toThrow('CHECK')
})

test('an entry has several consoles, but one main one', () => {
  logGame()
  const ps5 = { entryId: 1, console: 'ps5' } as const

  expect(() =>
    database
      .insert(gameEntryConsoles)
      .values({ ...ps5, isMain: true })
      .run(),
  ).toThrow('UNIQUE')
  database
    .insert(gameEntryConsoles)
    .values({ ...ps5, isMain: false })
    .run()

  expect(database.select().from(gameEntryConsoles).all()).toHaveLength(2)
})

test('usernames that differ only in case are the same', () => {
  expect(() =>
    database.insert(user).values(person('other', 'ANA')).run(),
  ).toThrow('UNIQUE')
})

test('several people can be without a username', () => {
  database
    .insert(user)
    .values([person('one', null), person('two', null)])
    .run()

  expect(database.select().from(user).all()).toHaveLength(3)
})

test('deleting the copy of the provider keeps the library', () => {
  database
    .insert(games)
    .values({
      itemId: 1,
      slug: 'bloodborne',
      name: 'Bloodborne',
      summary: '',
      coverUrl: 'https://example.com/cover.jpg',
      thumbnailUrl: 'https://example.com/thumbnail.jpg',
      creditUrl: 'https://example.com/bloodborne',
      supportedConsoles: ['ps4'],
      fetchedAt: NOW,
    })
    .run()
  logGame()

  database.delete(games).run()

  expect(database.select().from(entries).all()).toHaveLength(1)
})

test('deleting an account deletes its library and its wishlist', () => {
  logGame()
  database
    .insert(items)
    .values({ id: 2, type: 'game', source: 'igdb', externalId: '119133' })
    .run()
  database
    .insert(wishlist)
    .values({ userId: 'ana', itemId: 2, addedAt: NOW })
    .run()

  database.delete(user).where(eq(user.id, 'ana')).run()

  for (const table of [entries, gameEntries, gameEntryConsoles, wishlist]) {
    expect(database.select().from(table).all()).toEqual([])
  }
})
