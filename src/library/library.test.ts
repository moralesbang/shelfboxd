import { expect, test } from 'bun:test'

import { checkGameLog, checkReturnToWishlist } from './library'
import type { GameLogRequest } from './library'

const NOW = new Date('2026-12-21T12:00:00Z')
const LOG: GameLogRequest = { status: 'played', year: 2025 }

test('the only console of a game is assigned without asking', () => {
  expect(checkGameLog(LOG, ['ps4'], NOW)).toEqual({
    kind: 'valid',
    log: { ...LOG, consoles: { mainConsole: 'ps4', otherConsoles: [] } },
  })
})

test('a game with several consoles needs a choice', () => {
  expect(checkGameLog(LOG, ['ps4', 'ps5'], NOW)).toEqual({
    kind: 'invalid',
    problem: 'consoleNotChosen',
  })
})

test('the main console stays apart and the repeated ones are lost', () => {
  const log: GameLogRequest = {
    ...LOG,
    consoles: { mainConsole: 'ps5', otherConsoles: ['ps4', 'ps5', 'ps4'] },
  }

  expect(checkGameLog(log, ['ps3', 'ps4', 'ps5'], NOW)).toEqual({
    kind: 'valid',
    log: { ...LOG, consoles: { mainConsole: 'ps5', otherConsoles: ['ps4'] } },
  })
})

test('a console that the game is not on is rejected', () => {
  const log: GameLogRequest = {
    ...LOG,
    consoles: { mainConsole: 'ps4', otherConsoles: ['ps1'] },
  }

  expect(checkGameLog(log, ['ps4'], NOW)).toEqual({
    kind: 'invalid',
    problem: 'consoleNotInGame',
  })
})

test('a game on no supported console cannot be logged', () => {
  expect(checkGameLog(LOG, [], NOW)).toEqual({
    kind: 'invalid',
    problem: 'noSupportedConsole',
  })
})

test.each([
  { year: 1994 },
  { year: 2025, month: 12 },
  { year: 2026 },
  { year: 2026, month: 12 },
])('%j is a possible date', (date) => {
  expect(checkGameLog({ ...LOG, ...date }, ['ps4'], NOW).kind).toBe('valid')
})

test.each([{ year: 1993 }, { year: 2027 }])(
  '%j is not a possible date',
  (date) => {
    expect(checkGameLog({ ...LOG, ...date }, ['ps4'], NOW)).toEqual({
      kind: 'invalid',
      problem: 'dateOutOfRange',
    })
  },
)

test('a month of this year that has not started is rejected', () => {
  const june = new Date('2026-06-15T12:00:00Z')

  expect(checkGameLog({ ...LOG, year: 2026, month: 7 }, ['ps4'], june)).toEqual(
    {
      kind: 'invalid',
      problem: 'dateOutOfRange',
    },
  )
})

test('the new year counts as soon as it starts somewhere', () => {
  const log = { ...LOG, year: 2027, month: 1 }

  const before = new Date('2026-12-31T09:59:00Z')
  const after = new Date('2026-12-31T10:00:00Z')
  expect(checkGameLog(log, ['ps4'], before).kind).toBe('invalid')
  expect(checkGameLog(log, ['ps4'], after).kind).toBe('valid')
})

const ENTRY = { wishlistedAt: NOW, ratingInHalfStars: null, review: null }

test('an entry returns to the wishlist with its original date', () => {
  expect(checkReturnToWishlist(ENTRY, false)).toEqual({
    kind: 'allowed',
    addedAt: NOW,
  })
})

test.each([{ ratingInHalfStars: 8 }, { review: 'Great.' }])(
  'losing %j needs a confirmation',
  (opinion) => {
    const entry = { ...ENTRY, ...opinion }

    expect(checkReturnToWishlist(entry, false)).toEqual({
      kind: 'wouldLoseRatingOrReview',
    })
    expect(checkReturnToWishlist(entry, true)).toEqual({
      kind: 'allowed',
      addedAt: NOW,
    })
  },
)

test('an entry that did not come from the wishlist cannot go there', () => {
  expect(checkReturnToWishlist({ ...ENTRY, wishlistedAt: null }, true)).toEqual(
    {
      kind: 'notFromWishlist',
    },
  )
})
