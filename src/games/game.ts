export const GAME_CONSOLES = ['ps1', 'ps2', 'ps3', 'ps4', 'ps5'] as const
export type GameConsole = (typeof GAME_CONSOLES)[number]

export type GameMatch = {
  slug: string
  name: string
  /** Missing when the game has no release date yet. */
  releaseYear?: number
  thumbnailUrl: string
}

/** A game as the app sees it, whichever provider it comes from. */
export type Game = GameMatch & {
  externalId: string
  summary: string
  coverUrl: string
  creditUrl: string
  supportedConsoles: Array<GameConsole>
}
