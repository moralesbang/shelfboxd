import { GAME_CONSOLES } from '#/games/game'
import type { Game } from '#/games/game'

import { CASES_PER_ROW, SHELF_ROWS } from './shelf'
import type { ShelfGame } from './shelf'

export const SAMPLE_SIZES = ['full', 'few', 'empty'] as const

export type SampleSize = (typeof SAMPLE_SIZES)[number]

export const SAMPLE_SOURCES = [...SAMPLE_SIZES, 'igdb'] as const

export type SampleSource = (typeof SAMPLE_SOURCES)[number]

const GAMES_IN_LAST_ROW = 12
const FEW_GAMES = 7
const SCATTER = 2654435761

const SIZES: Record<SampleSize, number> = {
  full: CASES_PER_ROW * (SHELF_ROWS - 1) + GAMES_IN_LAST_ROW,
  few: FEW_GAMES,
  empty: 0,
}

const FIRST_WORDS = [
  'Ember',
  'Neon',
  'Static',
  'Iron',
  'Velvet',
  'Concrete',
  'Midnight',
  'Paper',
  'Chrome',
  'Crimson',
  'Solar',
  'Rusty',
  'Feral',
  'Glass',
]

const SECOND_WORDS = [
  'Hollow',
  'Drift',
  'District',
  'Saints',
  'Rally',
  'Kingdom',
  'Signal',
  'Rebels',
  'Circuit',
  'Riot',
  'Harbor',
  'Skyline',
  'Thunder',
  'Alley',
  'Frontier',
  'Arcade',
]

const SPINE_COLORS = [
  '#1d3fbf',
  '#111111',
  '#f2f2f2',
  '#c2271b',
  '#f4c20d',
  '#1f8a4c',
  '#6b2fa3',
  '#e86a1a',
  '#2b2b2b',
  '#0d7fb8',
]

function pick<T>(list: ReadonlyArray<T>, index: number): T {
  const item = list[index % list.length]
  if (item === undefined) throw new Error('The list is empty.')
  return item
}

function sampleGame(index: number): ShelfGame {
  const first = pick(FIRST_WORDS, index)
  const second = pick(SECOND_WORDS, Math.floor(index / FIRST_WORDS.length))
  return {
    id: `sample-${index}`,
    name: `${first} ${second}`,
    platform: pick(GAME_CONSOLES, index),
    spineColor: pick(SPINE_COLORS, Math.imul(index, SCATTER) >>> 0),
  }
}

export function sampleCollection(size: SampleSize): Array<ShelfGame> {
  return Array.from({ length: SIZES[size] }, (_, index) => sampleGame(index))
}

export function shelfGamesFrom(games: ReadonlyArray<Game>): Array<ShelfGame> {
  return games.map((game, index) => ({
    id: game.slug,
    name: game.name,
    platform: game.supportedConsoles.at(-1) ?? 'ps5',
    spineColor: pick(SPINE_COLORS, Math.imul(index, SCATTER) >>> 0),
    game,
  }))
}
