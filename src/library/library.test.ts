import { expect, test } from 'bun:test'

import { checkGameLog, checkReturn } from './library'
import type { GameLog } from './library'

const NOW = new Date('2026-12-21T12:00:00Z')
const LOG: GameLog = { status: 'played', year: 2025, consoles: [] }

test('the only console of a game is assigned without asking', () => {
  expect(checkGameLog(LOG, ['ps4'], NOW)).toEqual({
    kind: 'valid',
    log: { ...LOG, consoles: ['ps4'] },
  })
})

test('a game with several consoles needs a choice', () => {
  expect(checkGameLog(LOG, ['ps4', 'ps5'], NOW)).toEqual({
    kind: 'invalid',
    problem: 'consoleRequired',
  })
})

test('the chosen consoles keep their order and lose the repeated ones', () => {
  const log: GameLog = { ...LOG, consoles: ['ps5', 'ps4', 'ps5'] }

  expect(checkGameLog(log, ['ps3', 'ps4', 'ps5'], NOW)).toEqual({
    kind: 'valid',
    log: { ...LOG, consoles: ['ps5', 'ps4'] },
  })
})

test('a console that the game is not on is rejected', () => {
  const log: GameLog = { ...LOG, consoles: ['ps4', 'ps1'] }

  expect(checkGameLog(log, ['ps4'], NOW)).toEqual({
    kind: 'invalid',
    problem: 'consoleUnavailable',
  })
})

test('a game on no supported console cannot be logged', () => {
  expect(checkGameLog(LOG, [], NOW)).toEqual({
    kind: 'invalid',
    problem: 'unsupportedGame',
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
      problem: 'invalidDate',
    })
  },
)

test('a month of this year that has not started is rejected', () => {
  const june = new Date('2026-06-15T12:00:00Z')

  expect(checkGameLog({ ...LOG, year: 2026, month: 7 }, ['ps4'], june)).toEqual(
    {
      kind: 'invalid',
      problem: 'invalidDate',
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

const ENTRY = { wishlistedAt: NOW, rating: null, review: null }

test('an entry returns to the wishlist with its original date', () => {
  expect(checkReturn(ENTRY, false)).toEqual({ kind: 'allowed', addedAt: NOW })
})

test.each([{ rating: 8 }, { review: 'Great.' }])(
  'losing %j needs a confirmation',
  (opinion) => {
    const entry = { ...ENTRY, ...opinion }

    expect(checkReturn(entry, false)).toEqual({ kind: 'needsConfirmation' })
    expect(checkReturn(entry, true)).toEqual({ kind: 'allowed', addedAt: NOW })
  },
)

test('an entry that did not come from the wishlist cannot go there', () => {
  expect(checkReturn({ ...ENTRY, wishlistedAt: null }, true)).toEqual({
    kind: 'notFromWishlist',
  })
})
