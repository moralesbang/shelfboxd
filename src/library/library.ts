import { z } from 'zod'

import { GAME_CONSOLES } from '../games/game'
import type { GameConsole } from '../games/game'

export const GAME_STATUSES = ['played', 'playing', 'unfinished'] as const
export type GameStatus = (typeof GAME_STATUSES)[number]

/** PlayStation went on sale that year, so nobody played these games before. */
export const FIRST_YEAR_PLAYED = 1994

const HOUR_MS = 60 * 60 * 1000
/** The time zone that is furthest ahead is 14 hours ahead of UTC. */
const FURTHEST_TIME_ZONE_MS = 14 * HOUR_MS

const chosenConsolesSchema = z.object({
  mainConsole: z.enum(GAME_CONSOLES),
  otherConsoles: z.array(z.enum(GAME_CONSOLES)),
})

export const gameLogSchema = z.object({
  status: z.enum(GAME_STATUSES),
  year: z.int(),
  month: z.int().min(1).max(12).optional(),
  consoles: chosenConsolesSchema.optional(),
})
export type GameLogRequest = z.infer<typeof gameLogSchema>
export type GameLog = GameLogRequest & {
  consoles: z.infer<typeof chosenConsolesSchema>
}

export type GameLogProblem =
  | 'dateOutOfRange'
  | 'noSupportedConsole'
  | 'consoleNotChosen'
  | 'consoleNotInGame'

export function checkGameLog(
  log: GameLogRequest,
  available: Array<GameConsole>,
  now: Date,
):
  | { kind: 'valid'; log: GameLog }
  | { kind: 'invalid'; problem: GameLogProblem } {
  if (!isPossibleDate(log, now)) return invalid('dateOutOfRange')
  const [firstAvailable, ...restAvailable] = available
  if (!firstAvailable) return invalid('noSupportedConsole')

  if (!log.consoles) {
    if (restAvailable.length > 0) return invalid('consoleNotChosen')
    const consoles = { mainConsole: firstAvailable, otherConsoles: [] }
    return valid({ ...log, consoles })
  }

  const { mainConsole } = log.consoles
  const chosen = new Set([mainConsole, ...log.consoles.otherConsoles])
  if ([...chosen].some((console) => !available.includes(console))) {
    return invalid('consoleNotInGame')
  }
  chosen.delete(mainConsole)
  return valid({
    ...log,
    consoles: { mainConsole, otherConsoles: [...chosen] },
  })
}

const valid = (log: GameLog) => ({ kind: 'valid', log }) as const
const invalid = (problem: GameLogProblem) =>
  ({ kind: 'invalid', problem }) as const

/** The year can have started for the person before it starts for the server. */
function isPossibleDate({ year, month }: GameLogRequest, now: Date) {
  const latest = new Date(now.getTime() + FURTHEST_TIME_ZONE_MS)
  const latestYear = latest.getUTCFullYear()
  if (year < FIRST_YEAR_PLAYED || year > latestYear) return false
  return year < latestYear || (month ?? 1) <= latest.getUTCMonth() + 1
}

type ReturnableEntry = {
  wishlistedAt: Date | null
  ratingInHalfStars: number | null
  review: string | null
}

/** Decides if an entry can go back to the wishlist, which deletes it. */
export function checkReturn(
  { wishlistedAt, ratingInHalfStars, review }: ReturnableEntry,
  acceptsLoss: boolean,
):
  | { kind: 'allowed'; addedAt: Date }
  | { kind: 'notFromWishlist' }
  | { kind: 'wouldLoseRatingOrReview' } {
  if (!wishlistedAt) return { kind: 'notFromWishlist' }
  if (!acceptsLoss && (ratingInHalfStars !== null || review !== null)) {
    return { kind: 'wouldLoseRatingOrReview' }
  }
  return { kind: 'allowed', addedAt: wishlistedAt }
}
