import { Database } from 'bun:sqlite'

import { drizzle } from 'drizzle-orm/bun-sqlite'
import { migrate } from 'drizzle-orm/bun-sqlite/migrator'

/** Opens the file, or `:memory:`, and applies the migrations it lacks. */
export function openDatabase(path: string) {
  const sqlite = new Database(path)
  sqlite.run('PRAGMA journal_mode = WAL')
  const database = drizzle(sqlite)

  // To change a table, a migration can drop it and create it again. With the
  // foreign keys on, that would delete the rows of other tables in cascade.
  sqlite.run('PRAGMA foreign_keys = OFF')
  migrate(database, { migrationsFolder: 'drizzle' })
  sqlite.run('PRAGMA foreign_keys = ON')

  return database
}
