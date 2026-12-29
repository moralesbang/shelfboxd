import { describe, expect, test } from 'bun:test'

import type { Game } from '#/games/game'

import { sampleCollection, shelfGamesFrom } from './sampleCollection'
import { SHELF_CAPACITY } from './shelf'

describe('the sample collection', () => {
  test('fits on the shelf with room to spare when full', () => {
    const games = sampleCollection('full')
    expect(games.length).toBeGreaterThan(SHELF_CAPACITY / 2)
    expect(games.length).toBeLessThan(SHELF_CAPACITY)
  })

  test('gives every game its own identifier and name', () => {
    const games = sampleCollection('full')
    expect(new Set(games.map(({ id }) => id)).size).toBe(games.length)
    expect(new Set(games.map(({ name }) => name)).size).toBe(games.length)
  })

  test('has a few games or none for the other sizes', () => {
    expect(sampleCollection('few').length).toBeLessThan(10)
    expect(sampleCollection('empty')).toEqual([])
  })
})

const game = (slug: string, supportedConsoles: Game['supportedConsoles']) => ({
  slug,
  name: slug,
  supportedConsoles,
  externalId: slug,
  summary: '',
  coverUrl: `${slug}.jpg`,
  creditUrl: '',
  thumbnailUrl: '',
})

describe('real games on the shelf', () => {
  test('show each game on its newest console and keep its data for the case', () => {
    const okami = game('okami', ['ps2', 'ps4'])
    const [first, second] = shelfGamesFrom([okami, game('mystery', [])])
    expect(first).toMatchObject({ id: 'okami', platform: 'ps4', game: okami })
    expect(second?.platform).toBe('ps5')
  })
})
