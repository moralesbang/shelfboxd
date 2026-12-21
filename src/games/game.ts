/** The consoles that Shelfboxd supports. */
export const GAME_CONSOLES = ['ps1', 'ps2', 'ps3', 'ps4', 'ps5'] as const
export type GameConsole = (typeof GAME_CONSOLES)[number]

/** A game as the app sees it, whichever provider it comes from. */
export type Game = {
  name: string
  summary: string
  coverUrl: string
  /** Page of the provider that the data comes from, to credit it. */
  sourceUrl: string
}

/** What a search shows of each game, enough to pick one. */
export type GameMatch = {
  slug: string
  name: string
  /** Missing when the game has no release date yet. */
  releaseYear?: number
  thumbnailUrl: string
}
