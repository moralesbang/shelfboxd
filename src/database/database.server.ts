import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

import { drizzle } from 'drizzle-orm/bun-sqlite'
import { migrate } from 'drizzle-orm/bun-sqlite/migrator'

export type AppDatabase = ReturnType<typeof openDatabase>

let appDatabase: AppDatabase | undefined

/** The database of the app. It opens on first use and keeps its data. */
export function getDatabase() {
  appDatabase ??= openDatabase(process.env.DATABASE_PATH || 'data/shelfboxd.db')
  return appDatabase
}

/** Opens the file, or `:memory:`, and applies the migrations it lacks. */
export function openDatabase(path: string) {
  // SQLite creates the file, but not its folder.
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const sqlite = new Database(path)
  // Another process can have the same file open, such as a second server.
  sqlite.run('PRAGMA busy_timeout = 5000')
  sqlite.run('PRAGMA journal_mode = WAL')
  const database = drizzle(sqlite)

  // To change a table, a migration can drop it and create it again. With the
  // foreign keys on, that would delete the rows of other tables in cascade.
  sqlite.run('PRAGMA foreign_keys = OFF')
  migrate(database, { migrationsFolder: 'drizzle' })
  sqlite.run('PRAGMA foreign_keys = ON')

  return database
}
