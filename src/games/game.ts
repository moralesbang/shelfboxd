/** A game as the app sees it, whichever provider it comes from. */
export type Game = {
  name: string
  summary: string
  coverUrl: string
  /** Page of the provider that the data comes from, to credit it. */
  sourceUrl: string
}
