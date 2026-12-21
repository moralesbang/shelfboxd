import { and, eq } from 'drizzle-orm'

import type { AppDatabase } from '../database/database.server'
import { checkReturnToWishlist } from './library'
import type { GameLog } from './library'
import {
  entries,
  gameEntries,
  gameEntryConsoles,
  wishlist,
} from './library.schema.server'

type LibraryKey = { userId: string; itemId: number }

// Both changes read before they write. An immediate transaction stops another
// process from changing the rows in between.
const IMMEDIATE = { behavior: 'immediate' } as const

/**
 * Saves a log that `checkGameLog` accepted. If the game was in the wishlist,
 * it leaves it, and the entry keeps the date for a possible return.
 */
export function saveGameLog(
  database: AppDatabase,
  key: LibraryKey,
  log: GameLog,
): 'logged' | 'alreadyLogged' {
  return database.transaction((tx) => {
    const isWished = and(
      eq(wishlist.userId, key.userId),
      eq(wishlist.itemId, key.itemId),
    )
    const wished = tx.select().from(wishlist).where(isWished).get()

    const entry = tx
      .insert(entries)
      .values({
        ...key,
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
  key: LibraryKey,
  acceptsLoss: boolean,
): 'returned' | 'notLogged' | 'notFromWishlist' | 'wouldLoseRatingOrReview' {
  return database.transaction((tx) => {
    const entry = tx
      .select()
      .from(entries)
      .where(
        and(eq(entries.userId, key.userId), eq(entries.itemId, key.itemId)),
      )
      .get()
    if (!entry) return 'notLogged'

    const check = checkReturnToWishlist(entry, acceptsLoss)
    if (check.kind !== 'allowed') return check.kind

    tx.delete(entries).where(eq(entries.id, entry.id)).run()
    tx.insert(wishlist)
      .values({ ...key, addedAt: check.addedAt })
      .run()
    return 'returned'
  }, IMMEDIATE)
}
