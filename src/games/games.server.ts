import { and, eq, ne } from 'drizzle-orm'

import type { AppDatabase } from '../database/database.server'
import { items } from '../items/items.schema.server'
import type { Game } from './game'
import { games } from './games.schema.server'

/**
 * Saves the copy of a game, or refreshes the one that exists. Returns the
 * identifier of its item, which never changes, for the library to refer to.
 */
export function saveGame(database: AppDatabase, game: Game): number {
  const { externalId, ...data } = game
  const identity = { type: 'game', source: 'igdb', externalId } as const
  const copy = {
    ...data,
    // Drizzle skips undefined values, which would keep an old year.
    releaseYear: game.releaseYear ?? null,
    fetchedAt: new Date(),
  }

  return database.transaction((tx) => {
    tx.insert(items).values(identity).onConflictDoNothing().run()
    const item = tx
      .select({ id: items.id })
      .from(items)
      .where(
        and(
          eq(items.type, identity.type),
          eq(items.source, identity.source),
          eq(items.externalId, externalId),
        ),
      )
      .get()
    if (!item) throw new Error('The item of the game was not saved.')

    // The provider can give the slug of one game to another. The old copy is
    // then out of date, and deleting it loses nothing that a person wrote.
    tx.delete(games)
      .where(and(eq(games.slug, game.slug), ne(games.itemId, item.id)))
      .run()
    tx.insert(games)
      .values({ itemId: item.id, ...copy })
      .onConflictDoUpdate({ target: games.itemId, set: copy })
      .run()
    return item.id
  })
}
