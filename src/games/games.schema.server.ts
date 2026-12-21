import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

import { items } from '../items/items.schema.server'
import type { GameConsole } from './game'

/**
 * Copy of the provider's data. Deleting a row loses nothing that a person
 * wrote, because the libraries refer to the item.
 */
export const games = sqliteTable('games', {
  itemId: integer('item_id')
    .primaryKey()
    .references(() => items.id, { onDelete: 'cascade' }),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  summary: text('summary').notNull(),
  coverUrl: text('cover_url').notNull(),
  thumbnailUrl: text('thumbnail_url').notNull(),
  creditUrl: text('source_url').notNull(),
  /** Null when the provider has no release date. */
  releaseYear: integer('release_year'),
  supportedConsoles: text('consoles', { mode: 'json' })
    .$type<Array<GameConsole>>()
    .notNull(),
  fetchedAt: integer('fetched_at', { mode: 'timestamp_ms' }).notNull(),
})
