import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'

/**
 * Anything that a person can log, whatever its type. It only holds the
 * identity: the data copied from a provider goes in the table of its type.
 */
export const items = sqliteTable(
  'items',
  {
    id: integer('id').primaryKey(),
    type: text('type', { enum: ['game'] }).notNull(),
    source: text('source', { enum: ['igdb'] }).notNull(),
    /** Identifier that the source gives to the item. */
    externalId: text('external_id').notNull(),
  },
  (table) => [unique().on(table.type, table.source, table.externalId)],
)
