import { Database } from 'bun:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

import { drizzle } from 'drizzle-orm/bun-sqlite'
import { migrate } from 'drizzle-orm/bun-sqlite/migrator'

const LOCK_WAIT_MS = 5000

export type AppDatabase = ReturnType<typeof openDatabase>

let appDatabase: AppDatabase | undefined

/** The database of the app. It opens on first use and keeps its data. */
export function getDatabase() {
  appDatabase ??= openDatabase(process.env.DATABASE_PATH || 'data/shelfboxd.db')
  return appDatabase
}

export function openDatabase(path: string, migrationsFolder = 'drizzle') {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const sqlite = new Database(path)
  sqlite.run(`PRAGMA busy_timeout = ${LOCK_WAIT_MS}`)
  sqlite.run('PRAGMA journal_mode = WAL')
  const database = drizzle(sqlite)

  sqlite.run('PRAGMA foreign_keys = OFF')
  migrate(database, { migrationsFolder })
  sqlite.run('PRAGMA foreign_keys = ON')

  return database
}
