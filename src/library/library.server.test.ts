import { beforeEach, expect, test } from 'bun:test'

import { eq } from 'drizzle-orm'

import { user } from '../auth/auth.schema.server'
import { openDatabase } from '../database/database.server'
import { items } from '../items/items.schema.server'
import type { GameLog } from './library'
import {
  entries,
  gameEntries,
  gameEntryConsoles,
  wishlist,
} from './library.schema.server'
import { returnEntryToWishlist, saveGameLog } from './library.server'

const WISHED_AT = new Date('2026-01-15T12:00:00Z')
const ANA = { userId: 'ana', itemId: 1 }
const BRUNO = { userId: 'bruno', itemId: 1 }
const LOG: GameLog = {
  status: 'playing',
  year: 2026,
  month: 3,
  consoles: { mainConsole: 'ps5', otherConsoles: ['ps4'] },
}

let database: ReturnType<typeof openDatabase>

beforeEach(() => {
  database = openDatabase(':memory:')
  for (const id of ['ana', 'bruno']) {
    database
      .insert(user)
      .values({
        id,
        name: id,
        email: `${id}@example.com`,
        createdAt: WISHED_AT,
        updatedAt: WISHED_AT,
      })
      .run()
  }
  database
    .insert(items)
    .values({ id: 1, type: 'game', source: 'igdb', externalId: '7334' })
    .run()
})

const wish = (owned: typeof ANA) =>
  database
    .insert(wishlist)
    .values({ ...owned, addedAt: WISHED_AT })
    .run()

const wishes = () => database.select().from(wishlist).all()
const logged = () => database.select().from(entries).all()

test('a log saves the date, the status and the consoles', () => {
  expect(saveGameLog(database, ANA, LOG)).toBe('logged')

  expect(logged()).toMatchObject([
    { ...ANA, year: 2026, month: 3, wishlistedAt: null },
  ])
  expect(database.select().from(gameEntries).all()).toMatchObject([
    { status: 'playing' },
  ])
  expect(
    database
      .select({
        console: gameEntryConsoles.console,
        isMain: gameEntryConsoles.isMain,
      })
      .from(gameEntryConsoles)
      .orderBy(gameEntryConsoles.console)
      .all(),
  ).toEqual([
    { console: 'ps4', isMain: false },
    { console: 'ps5', isMain: true },
  ])
})

test('a game leaves the wishlist and returns with its original date', () => {
  wish(ANA)

  saveGameLog(database, ANA, LOG)
  expect(wishes()).toEqual([])

  expect(returnEntryToWishlist(database, ANA, false)).toBe('returned')
  expect(wishes()).toEqual([{ ...ANA, addedAt: WISHED_AT }])
  for (const table of [entries, gameEntries, gameEntryConsoles]) {
    expect(database.select().from(table).all()).toEqual([])
  }
})

test('a log that fails leaves the game in the wishlist', () => {
  wish(ANA)
  const repeated: GameLog = {
    ...LOG,
    consoles: { mainConsole: 'ps4', otherConsoles: ['ps4'] },
  }

  expect(() => saveGameLog(database, ANA, repeated)).toThrow()

  expect(wishes()).toHaveLength(1)
  expect(logged()).toEqual([])
})

test('logging a game again keeps the first entry', () => {
  saveGameLog(database, ANA, LOG)

  expect(saveGameLog(database, ANA, { ...LOG, year: 2020 })).toBe(
    'alreadyLogged',
  )

  expect(logged()).toMatchObject([{ year: 2026 }])
})

test('a rating is only lost when the person accepts it', () => {
  wish(ANA)
  saveGameLog(database, ANA, LOG)
  database.update(entries).set({ ratingInHalfStars: 9 }).run()

  expect(returnEntryToWishlist(database, ANA, false)).toBe(
    'wouldLoseRatingOrReview',
  )
  expect(logged()).toMatchObject([{ ratingInHalfStars: 9 }])
  expect(wishes()).toEqual([])

  expect(returnEntryToWishlist(database, ANA, true)).toBe('returned')
  expect(logged()).toEqual([])
})

test('a game that was logged directly stays on the shelf', () => {
  saveGameLog(database, ANA, LOG)

  expect(returnEntryToWishlist(database, ANA, true)).toBe('notFromWishlist')
  expect(logged()).toHaveLength(1)
})

test('each person changes only their own library', () => {
  wish(ANA)
  wish(BRUNO)
  saveGameLog(database, ANA, LOG)

  expect(wishes()).toMatchObject([BRUNO])
  expect(returnEntryToWishlist(database, BRUNO, true)).toBe('notLogged')
  expect(
    database.select().from(entries).where(eq(entries.userId, 'ana')).all(),
  ).toHaveLength(1)
})
