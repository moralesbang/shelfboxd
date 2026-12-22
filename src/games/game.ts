export const MIN_SEARCH_LENGTH = 2
export const MAX_SEARCH_LENGTH = 100

export const GAME_CONSOLES = ['ps1', 'ps2', 'ps3', 'ps4', 'ps5'] as const
export type GameConsole = (typeof GAME_CONSOLES)[number]

export type GameMatch = {
  slug: string
  name: string
  releaseYear?: number
  thumbnailUrl: string
}

export type Game = GameMatch & {
  externalId: string
  summary: string
  coverUrl: string
  creditUrl: string
  supportedConsoles: Array<GameConsole>
}
