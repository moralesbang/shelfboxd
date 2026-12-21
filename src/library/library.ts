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

/** What a person fills in to log a game. */
export const gameLogSchema = z.object({
  status: z.enum(GAME_STATUSES),
  year: z.int(),
  month: z.int().min(1).max(12).optional(),
  /** The main one goes first. Empty when the person did not have to choose. */
  consoles: z.array(z.enum(GAME_CONSOLES)),
})
export type GameLog = z.infer<typeof gameLogSchema>

export type GameLogProblem =
  /** The date is in the future, or before the first PlayStation. */
  | 'invalidDate'
  /** The game is on no console that the app supports. */
  | 'unsupportedGame'
  /** The game has several consoles and the person chose none. */
  | 'consoleRequired'
  /** The game is not on one of the chosen consoles. */
  | 'consoleUnavailable'

/** Checks a log against the consoles of the game, and completes its consoles. */
export function checkGameLog(
  log: GameLog,
  available: Array<GameConsole>,
  now: Date,
):
  | { kind: 'valid'; log: GameLog }
  | { kind: 'invalid'; problem: GameLogProblem } {
  if (!isPossibleDate(log, now)) return invalid('invalidDate')
  if (available.length === 0) return invalid('unsupportedGame')

  const chosen = [...new Set(log.consoles)]
  if (chosen.some((console) => !available.includes(console))) {
    return invalid('consoleUnavailable')
  }
  if (chosen.length > 0) return valid({ ...log, consoles: chosen })
  if (available.length > 1) return invalid('consoleRequired')
  return valid({ ...log, consoles: available })
}

const valid = (log: GameLog) => ({ kind: 'valid', log }) as const
const invalid = (problem: GameLogProblem) =>
  ({ kind: 'invalid', problem }) as const

/** The year can have started for the person before it starts for the server. */
function isPossibleDate({ year, month }: GameLog, now: Date) {
  const latest = new Date(now.getTime() + FURTHEST_TIME_ZONE_MS)
  const latestYear = latest.getUTCFullYear()
  if (year < FIRST_YEAR_PLAYED || year > latestYear) return false
  return year < latestYear || (month ?? 1) <= latest.getUTCMonth() + 1
}

type ReturnableEntry = {
  wishlistedAt: Date | null
  rating: number | null
  review: string | null
}

/** Decides if an entry can go back to the wishlist, which deletes it. */
export function checkReturn(
  { wishlistedAt, rating, review }: ReturnableEntry,
  acceptsLoss: boolean,
):
  | { kind: 'allowed'; addedAt: Date }
  | { kind: 'notFromWishlist' }
  /** The rating or the review would be lost, and the person must accept it. */
  | { kind: 'needsConfirmation' } {
  if (!wishlistedAt) return { kind: 'notFromWishlist' }
  if (!acceptsLoss && (rating !== null || review !== null)) {
    return { kind: 'needsConfirmation' }
  }
  return { kind: 'allowed', addedAt: wishlistedAt }
}
