import { and, eq } from 'drizzle-orm'

import type { AppDatabase } from '../database/database.server'
import { checkReturn } from './library'
import type { GameLog } from './library'
import {
  entries,
  gameEntries,
  gameEntryConsoles,
  wishlist,
} from './library.schema.server'

/** What identifies an entry, and also a game in a wishlist. */
type Owned = { userId: string; itemId: number }

// Both changes read before they write. An immediate transaction stops another
// process from changing the rows in between.
const IMMEDIATE = { behavior: 'immediate' } as const

/**
 * Saves a log that `checkGameLog` accepted. If the game was in the wishlist,
 * it leaves it, and the entry keeps the date for a possible return.
 */
export function saveGameLog(
  database: AppDatabase,
  owned: Owned,
  log: GameLog,
): 'logged' | 'alreadyLogged' {
  return database.transaction((tx) => {
    const isWished = and(
      eq(wishlist.userId, owned.userId),
      eq(wishlist.itemId, owned.itemId),
    )
    const wished = tx.select().from(wishlist).where(isWished).get()

    const entry = tx
      .insert(entries)
      .values({
        ...owned,
        year: log.year,
        month: log.month,
        addedAt: new Date(),
        wishlistedAt: wished?.addedAt,
      })
      .onConflictDoNothing({ target: [entries.userId, entries.itemId] })
      .returning({ id: entries.id })
      .get()
    if (!entry) return 'alreadyLogged'

    tx.insert(gameEntries)
      .values({ entryId: entry.id, status: log.status })
      .run()
    const { mainConsole, otherConsoles } = log.consoles
    tx.insert(gameEntryConsoles)
      .values(
        [mainConsole, ...otherConsoles].map((console) => ({
          entryId: entry.id,
          console,
          isMain: console === mainConsole,
        })),
      )
      .run()
    tx.delete(wishlist).where(isWished).run()
    return 'logged'
  }, IMMEDIATE)
}

export function returnEntryToWishlist(
  database: AppDatabase,
  owned: Owned,
  acceptsLoss: boolean,
): 'returned' | 'notLogged' | 'notFromWishlist' | 'wouldLoseRatingOrReview' {
  return database.transaction((tx) => {
    const entry = tx
      .select()
      .from(entries)
      .where(
        and(eq(entries.userId, owned.userId), eq(entries.itemId, owned.itemId)),
      )
      .get()
    if (!entry) return 'notLogged'

    const check = checkReturn(entry, acceptsLoss)
    if (check.kind !== 'allowed') return check.kind

    tx.delete(entries).where(eq(entries.id, entry.id)).run()
    tx.insert(wishlist)
      .values({ ...owned, addedAt: check.addedAt })
      .run()
    return 'returned'
  }, IMMEDIATE)
}
