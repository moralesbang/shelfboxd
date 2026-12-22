import { integer, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core'

export const items = sqliteTable(
  'items',
  {
    id: integer('id').primaryKey(),
    type: text('type', { enum: ['game'] }).notNull(),
    source: text('source', { enum: ['igdb'] }).notNull(),
    externalId: text('external_id').notNull(),
  },
  (table) => [unique().on(table.type, table.source, table.externalId)],
)
