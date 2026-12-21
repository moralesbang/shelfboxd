import { sql } from 'drizzle-orm'
import {
  check,
  integer,
  primaryKey,
  sqliteTable,
  text,
  unique,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'

import { user } from '../auth/auth.schema.server'
import { GAME_CONSOLES } from '../games/game'
import { items } from '../items/items.schema.server'
import { GAME_STATUSES } from './library'

/** What a person logged about an item, with the fields common to all types. */
export const entries = sqliteTable(
  'entries',
  {
    id: integer('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    itemId: integer('item_id')
      .notNull()
      .references(() => items.id),
    year: integer('year').notNull(),
    month: integer('month'),
    /** In half stars, from 1 to 10. */
    rating: integer('rating'),
    review: text('review'),
    addedAt: integer('added_at', { mode: 'timestamp_ms' }).notNull(),
    /** When it entered the wishlist, to put it back there with its date. */
    wishlistedAt: integer('wishlisted_at', { mode: 'timestamp_ms' }),
  },
  (table) => [
    unique().on(table.userId, table.itemId),
    // Lists instead of ranges, because a range accepts 4.5.
    check(
      'entries_month',
      sql`${table.month} in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12)`,
    ),
    check(
      'entries_rating',
      sql`${table.rating} in (1, 2, 3, 4, 5, 6, 7, 8, 9, 10)`,
    ),
  ],
)

/** The fields that only an entry of a game has. */
export const gameEntries = sqliteTable('game_entries', {
  entryId: integer('entry_id')
    .primaryKey()
    .references(() => entries.id, { onDelete: 'cascade' }),
  status: text('status', { enum: GAME_STATUSES }).notNull(),
})

/** The database allows an entry without consoles; the library rules do not. */
export const gameEntryConsoles = sqliteTable(
  'game_entry_consoles',
  {
    entryId: integer('entry_id')
      .notNull()
      .references(() => gameEntries.entryId, { onDelete: 'cascade' }),
    console: text('console', { enum: GAME_CONSOLES }).notNull(),
    /** The one whose case appears first on the shelf. */
    isMain: integer('is_main', { mode: 'boolean' }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.entryId, table.console] }),
    uniqueIndex('game_entry_consoles_one_main')
      .on(table.entryId)
      .where(sql`${table.isMain} = 1`),
  ],
)

/** Private: nothing public may read this table. */
export const wishlist = sqliteTable(
  'wishlist',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    itemId: integer('item_id')
      .notNull()
      .references(() => items.id),
    addedAt: integer('added_at', { mode: 'timestamp_ms' }).notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.itemId] })],
)
